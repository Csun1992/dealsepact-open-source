import base64
import io
import re
from dataclasses import dataclass
from typing import cast

from pptx.chart.chart import Chart
from pptx.chart.data import CategoryChartData, ChartData
from pptx.dml.color import RGBColor
from pptx.enum.chart import XL_CHART_TYPE
from pptx.enum.text import MSO_VERTICAL_ANCHOR, PP_ALIGN
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls
from pptx.oxml.xmlchemy import OxmlElement
from pptx.presentation import Presentation
from pptx.shapes.autoshape import Shape
from pptx.shapes.freeform import FreeformBuilder
from pptx.slide import Slide
from pptx.text.text import _Paragraph  # type: ignore
from pptx.util import Emu, Inches, Length, Pt

from app.ts_sync.generated.ExportPptxSchema import (
    ExportableImageSchema,
    ExportableParallelogramSchema,
    ExportableTextSchema,
    ExportableTextV2Schema,
    ExportNode,
    ExportPptxSchema,
    FontWeightSchema,
    FormatSchema,
    Level,
    ObjectFit,
    PlotSchemaWithPlaceholders,
    PlotType,
    SlideDimensions,
    TableV2SchemaWithPlaceholders,
    TextAlignmentSchema,
)


# Data structure for a run - a piece of text with formatting.
@dataclass
class PPTXRun:
    text: str
    bold: bool = False
    italic: bool = False
    underline: bool = False  # Extend as needed


# Data structure for a paragraph - it holds a list of runs and an optional bullet level.
@dataclass
class PPTXParagraph:
    runs: list[PPTXRun]
    level: int | None = None  # None for normal paragraphs, 0+ for bullet levels


def parse_markdown_runs(text: str) -> list[PPTXRun]:
    """
    Parses a markdown text string into a list of runs with formatting applied.
    Supports:
      - ***text*** or ___text___ for bold+italic
      - **text** or __text__ for bold
      - *text* or _text_ for italic

    Args:
        text (str): The input text with markdown formatting.

    Returns:
        List[PPTXRun]: A list of runs reflecting the formatting.
    """
    # This regex looks for triple markers (*** or ___), double markers (** or __),
    # or single markers (* or _). The order is important so that longer markers are tried first.
    pattern = re.compile(
        r"(\*\*\*|___)(.*?)\1"  # group 1: bold+italic
        r"|(\*\*|__)(.*?)\3"  # group 3: bold only
        r"|(\*|_)(.*?)\5"  # group 5: italic only
    )

    runs = []
    last_end = 0
    for match in pattern.finditer(text):
        start, end = match.span()
        # Append any plain text preceding this match.
        if start > last_end:
            runs.append(PPTXRun(text=text[last_end:start]))

        if match.group(1):  # Bold+italic
            inner_text = match.group(2)
            runs.append(PPTXRun(text=inner_text, bold=True, italic=True))
        elif match.group(3):  # Bold only
            inner_text = match.group(4)
            runs.append(PPTXRun(text=inner_text, bold=True))
        elif match.group(5):  # Italic only
            inner_text = match.group(6)
            runs.append(PPTXRun(text=inner_text, italic=True))

        last_end = end

    # Append any remaining text after the last markdown marker.
    if last_end < len(text):
        runs.append(PPTXRun(text=text[last_end:]))

    return runs


def parse_markdown_for_pptx(md_text: str) -> list[PPTXParagraph]:
    """
    Parses a markdown string into a structured list of paragraphs and bullet points for PowerPoint.
    Each paragraph is represented as a list of runs (with formatting) plus an optional bullet level.

    Args:
        md_text (str): Markdown string containing paragraphs, lists, and nested lists.

    Returns:
        List[PPTXParagraph]: A list where each entry contains:
            - "runs" (List[PPTXRun]): The runs with text and formatting.
            - "level" (Optional[int]): The bullet point level (None for normal paragraphs, 0+ for bullets).
    """
    lines = md_text.split("\n")
    parsed: list[PPTXParagraph] = []
    bullet_stack: list[str] = []  # Track nesting levels

    for line in lines:
        line = line.strip()
        if not line:
            continue  # Skip empty lines

        # Match unordered (-, *, +) or ordered (1., 2., etc.) list items.
        bullet_match = re.match(r"^(\s*)([-*+]|\d+\.)\s+(.*)$", line)
        if bullet_match:
            indent = bullet_match.group(1)
            bullet = bullet_match.group(2)
            text = bullet_match.group(3)
            level = len(indent) // 2  # Assume 2 spaces per nesting level

            # Adjust the bullet stack to maintain correct levels.
            while len(bullet_stack) > level:
                bullet_stack.pop()
            if len(bullet_stack) < level:
                bullet_stack.append(bullet)

            runs = parse_markdown_runs(text)
            parsed.append(PPTXParagraph(runs=runs, level=level))
        else:
            # Normal paragraph (not a bullet point).
            runs = parse_markdown_runs(line)
            parsed.append(PPTXParagraph(runs=runs, level=None))

    return parsed


CSS_PIXELS_PER_INCH = 96
PT_PER_INCH = 72


def css_pixels_to_slide_units(css_pixels: float) -> Inches:
    return Inches(css_pixels / CSS_PIXELS_PER_INCH)


def hex_to_rgb(hex_color: str) -> RGBColor:
    hex_color = hex_color.lstrip("#")
    return RGBColor.from_string(hex_color)


def hex_to_rgba(hex_color: str) -> tuple[int, int, int] | tuple[int, int, int, int]:
    """
    Convert a hex color string to a tuple.
    Supports both RGB (#RRGGBB) and RGBA (#RRGGBBAA) formats.

    :param hex_color: A hex color string, with or without a leading '#'
    :return: A tuple of (R, G, B) or (R, G, B, A) where each value is an integer (0-255)
    """
    hex_color = hex_color.lstrip("#")
    if len(hex_color) == 6:
        r = int(hex_color[0:2], 16)
        g = int(hex_color[2:4], 16)
        b = int(hex_color[4:6], 16)
        return (r, g, b)
    elif len(hex_color) == 8:
        r = int(hex_color[0:2], 16)
        g = int(hex_color[2:4], 16)
        b = int(hex_color[4:6], 16)
        a = int(hex_color[6:8], 16)
        return (r, g, b, a)
    else:
        raise ValueError(
            "Hex color must be in 6-digit (RRGGBB) or 8-digit (RRGGBBAA) format."
        )


def get_bounds_in_slide_for_export_node(
    prs: Presentation,
    slide_dimensions: SlideDimensions,
    export_node: ExportNode,
) -> tuple[Length, Length, Length, Length]:
    if prs.slide_width is None or prs.slide_height is None:
        raise ValueError("Presentation slide dimensions are not set")

    left = css_to_length(prs, slide_dimensions, export_node.rect.x)
    top = css_to_length(prs, slide_dimensions, export_node.rect.y)
    width = css_to_length(prs, slide_dimensions, export_node.rect.width)
    height = css_to_length(prs, slide_dimensions, export_node.rect.height)

    return (left, top, width, height)


def css_to_length(
    prs: Presentation,
    slide_dimensions: SlideDimensions,
    css_px: int | float,
) -> Length:
    if prs.slide_width is None or prs.slide_height is None:
        raise ValueError("Presentation slide dimensions are not set")

    inches = css_px * prs.slide_width.inches / slide_dimensions.width
    return Inches(inches)


def apply_bullet_styles(p: _Paragraph):
    pPr = p._p.get_or_add_pPr()  # type: ignore
    bullet_margin = Pt(22.5)
    pPr.set("marL", f"{bullet_margin}")
    pPr.set("indent", f"-{bullet_margin}")
    bullet_xml = '<a:buChar char="•" {} />'.format(nsdecls("a"))
    pPr.append(parse_xml(bullet_xml))


def add_text_content_to_slide(
    prs: Presentation,
    slide: Slide,
    slide_dimensions: SlideDimensions,
    export_node: ExportNode,
    exportable_text: ExportableTextSchema,
) -> None:
    left, top, width, height = get_bounds_in_slide_for_export_node(
        prs, slide_dimensions, export_node
    )

    parsed_text = parse_markdown_for_pptx(exportable_text.text)

    textbox = slide.shapes.add_textbox(left, top, width, height)
    text_frame = textbox.text_frame

    font_name = "Aptos"
    font_bold = False
    font_color = None
    font_size = Pt(12)
    if exportable_text.level == Level("title"):
        font_size = Pt(32)
        font_name = "Garamond"
        font_bold = True
        font_color = hex_to_rgb("#113F61")
    elif exportable_text.level == Level("subtitle"):
        font_size = Pt(20)
        font_name = "Garamond"
        font_bold = True
        font_color = hex_to_rgb("#113F61")
    text_frame.word_wrap = True

    for idx, parsed in enumerate(parsed_text):
        p = (
            text_frame.paragraphs[idx]
            if idx < len(text_frame.paragraphs)
            else text_frame.add_paragraph()
        )
        for run in parsed.runs:
            run_obj = p.add_run()
            run_obj.text = run.text
            run_obj.font.bold = run.bold or font_bold
            run_obj.font.italic = run.italic
            run_obj.font.underline = run.underline

        if parsed.level is not None:
            p.level = parsed.level
            apply_bullet_styles(p)

        p.space_after = Pt(8)
        p.font.size = font_size
        p.font.name = font_name
        p.font.bold = font_bold
        if font_color:
            p.font.color.rgb = font_color


def add_textv2_content_to_slide(
    prs: Presentation,
    slide: Slide,
    slide_dimensions: SlideDimensions,
    export_node: ExportNode,
    exportable_text: ExportableTextV2Schema,
) -> None:
    left, top, width, height = get_bounds_in_slide_for_export_node(
        prs, slide_dimensions, export_node
    )

    parsed_text = parse_markdown_for_pptx(exportable_text.text)

    textbox = slide.shapes.add_textbox(left, top, width, height)
    text_frame = textbox.text_frame

    if exportable_text.backgroundColor:
        textbox.fill.solid()
        textbox.fill.fore_color.rgb = hex_to_rgb(exportable_text.backgroundColor)

    if exportable_text.padding:
        text_frame.margin_left = Pt(exportable_text.padding.left)
        text_frame.margin_right = Pt(exportable_text.padding.right)
        text_frame.margin_top = Pt(exportable_text.padding.top)
        text_frame.margin_bottom = Pt(exportable_text.padding.bottom)

    font_name = exportable_text.font.value
    font_bold = exportable_text.fontWeight == FontWeightSchema("bold")
    font_color = hex_to_rgb(exportable_text.color)
    font_size = Pt(exportable_text.fontSize)
    alignment = {
        TextAlignmentSchema.left: PP_ALIGN.LEFT,
        TextAlignmentSchema.center: PP_ALIGN.CENTER,
        TextAlignmentSchema.right: PP_ALIGN.RIGHT,
        None: None,
    }[exportable_text.textAlignment]
    space_after_paragraph = Pt(exportable_text.paragraphSpaceAfter or 8)
    text_frame.word_wrap = True

    for idx, parsed in enumerate(parsed_text):
        p = (
            text_frame.paragraphs[idx]
            if idx < len(text_frame.paragraphs)
            else text_frame.add_paragraph()
        )
        for run in parsed.runs:
            run_obj = p.add_run()
            run_obj.text = run.text
            run_obj.font.bold = run.bold or font_bold
            run_obj.font.italic = run.italic
            run_obj.font.underline = run.underline

        if parsed.level is not None:
            p.level = parsed.level
            apply_bullet_styles(p)

        p.space_after = space_after_paragraph
        p.font.size = font_size
        p.font.name = font_name
        p.font.bold = font_bold
        if alignment:
            p.alignment = alignment
        if font_color:
            p.font.color.rgb = font_color


def add_table_content_to_slide(
    prs: Presentation,
    slide: Slide,
    slide_dimensions: SlideDimensions,
    export_node: ExportNode,
    table: TableV2SchemaWithPlaceholders,
) -> None:
    left, top, width, height = get_bounds_in_slide_for_export_node(
        prs, slide_dimensions, export_node
    )

    num_rows = len(table.rows)
    num_cols = len(table.rows[0])
    table_shape = slide.shapes.add_table(num_rows, num_cols, left, top, width, height)
    pptx_table = table_shape.table

    for row_idx, row in enumerate(table.rows):
        for col_idx, cell_text in enumerate(row):
            cell = pptx_table.cell(row_idx, col_idx)
            cell.text_frame.text = cell_text
            cell.vertical_anchor = MSO_VERTICAL_ANCHOR.MIDDLE
            for p in cell.text_frame.paragraphs:
                p.font.size = Pt(12)
                p.font.bold = row_idx == 0


def add_parallelogram(
    prs: Presentation,
    slide: Slide,
    slide_dimensions: SlideDimensions,
    export_node: ExportNode,
    parallelogram: ExportableParallelogramSchema,
):
    left, top, width, height = get_bounds_in_slide_for_export_node(
        prs, slide_dimensions, export_node
    )
    color = hex_to_rgba(parallelogram.color)
    skew = css_to_length(prs, slide_dimensions, parallelogram.skew)
    _add_parallelogram(
        slide,
        left,
        top,
        width,
        height,
        color,
        skew,
        left_side=parallelogram.left,
        right_side=parallelogram.right,
    )


def _add_parallelogram(
    slide: Slide,
    left: Length,
    top: Length,
    width: Length,
    height: Length,
    color: tuple[int, int, int] | tuple[int, int, int, int],  # RGBA
    skew: Length,
    left_side: bool = True,
    right_side: bool = True,
):
    """
    Adds a custom-skewed parallelogram to a slide using a freeform shape.
    If right_side is True, the effective width is reduced by abs(skew),
    similar to how a CSS clip-path might behave.

    :param slide: The slide to add the shape to.
    :param left: The left coordinate (EMU) where the shape begins.
    :param top: The top coordinate (EMU) where the shape begins.
    :param width: The overall width (EMU) of the shape container.
    :param height: The height (EMU) of the shape.
    :param color: An RGB tuple (e.g. (0, 128, 255)).
    :param skew: The skew amount (EMU). Positive or negative values allowed. A triangle of width `skew` will be cut out of the sides to form a parallelogram.
    :param left_side: If True, apply skew on the left side.
    :param right_side: If True, apply skew on the right side.
    :return: The freeform shape object.
    """

    if not left_side and not right_side:
        # No skew on either side: just a rectangle.
        pts = [
            (left, top),
            (left + width, top),
            (left + width, top + height),
            (left, top + height),
        ]
    else:
        # Calculate offsets for each corner, mimicking the React component logic.
        topLeftX = max(skew, 0) if left_side else 0
        topRightX = max(width + skew, width) if right_side else width
        bottomLeftX = max(-skew, 0) if left_side else 0
        bottomRightX = max(width - skew, width) if right_side else width

        pts = [
            (left + topLeftX, top),  # Top-left
            (left + topRightX, top),  # Top-right
            (left + bottomRightX, top + height),  # Bottom-right
            (left + bottomLeftX, top + height),  # Bottom-left
        ]

    # Build the freeform shape using FreeformBuilder.
    builder = FreeformBuilder(slide.shapes, left, top, 1, 1)
    builder.move_to(*pts[0])
    builder.add_line_segments(pts, close=True)
    base_shape = builder.convert_to_shape()
    shape = Shape(base_shape._element, base_shape._parent)  # type: ignore

    # Apply a solid fill color.
    shape.fill.solid()
    if len(color) == 3:
        shape.fill.fore_color.rgb = RGBColor(*color)
    elif len(color) == 4:
        r, g, b, a = color
        shape.fill.fore_color.rgb = RGBColor(r, g, b)
        # Convert the 0-255 alpha to a transparency value (0 = opaque, 100000 = fully transparent)
        transparency = int((255 - a) / 255 * 100000)
        # Locate the <a:srgbClr> element inside the fill's XML.
        srgbClr = shape.fill._fill._solidFill.srgbClr  # type: ignore
        if srgbClr is not None:
            alpha_el = OxmlElement("a:alpha")
            alpha_el.set("val", str(transparency))
            srgbClr.append(alpha_el)
        else:
            raise ValueError(
                "Could not find the srgbClr element in the fill color XML."
            )

    # Optionally remove the border.
    shape.line.fill.background()
    return shape


def get_xl_chart_type_for_plot_type(plot_type: PlotType) -> XL_CHART_TYPE:
    if plot_type == PlotType.bar:
        return XL_CHART_TYPE.COLUMN_CLUSTERED
    elif plot_type == PlotType.pie:
        return XL_CHART_TYPE.PIE
    elif plot_type == PlotType.stacked_bar:
        return XL_CHART_TYPE.COLUMN_STACKED
    elif plot_type == PlotType.line:
        return XL_CHART_TYPE.LINE
    else:
        print("UNEXPECTED PLOT TYPE", plot_type, "DEFAULTING TO BAR")
        return XL_CHART_TYPE.COLUMN_CLUSTERED


def add_chart_to_slide(
    prs: Presentation,
    slide: Slide,
    export_data: ExportPptxSchema,
    export_node: ExportNode,
    chart: PlotSchemaWithPlaceholders,
) -> None:
    """Main routing function: creates chart data, adds the chart shape, and routes formatting."""
    left, top, width, height = get_bounds_in_slide_for_export_node(
        prs, export_data.slideDimensions, export_node
    )

    chart_data = CategoryChartData()
    chart_data.categories = chart.xValues

    for series_name, series_values in zip(chart.yLabel, chart.yValues, strict=False):
        chart_data.add_series(series_name, series_values)

    chart_type = get_xl_chart_type_for_plot_type(chart.plotType)
    graphic_frame = slide.shapes.add_chart(
        chart_type, left, top, width, height, cast(ChartData, chart_data)
    )
    pptx_chart = cast(Chart, graphic_frame.chart)  # type: ignore

    series_colors = [hex_to_rgb(hex) for hex in export_data.theme.chartColors]

    # Route to the correct formatting function based on chart type.
    if chart_type != XL_CHART_TYPE.PIE:
        format_series_chart(pptx_chart, chart, series_colors)
    else:
        format_pie_chart(pptx_chart, series_colors)


def format_series_chart(
    pptx_chart: Chart, chart: PlotSchemaWithPlaceholders, series_colors: list[RGBColor]
) -> None:
    """Series based chart function: formats axes, tick labels, legend and series colors."""
    if chart.xLabel:
        category_axis = pptx_chart.category_axis
        category_axis.has_title = True
        category_axis.axis_title.text_frame.text = chart.xLabel

        for paragraph in category_axis.axis_title.text_frame.paragraphs:
            for run in paragraph.runs:
                run.font.name = "Aptos"
                run.font.size = Pt(14)

    if chart.unitLabel:
        value_axis = pptx_chart.value_axis
        value_axis.has_title = True
        value_axis.axis_title.text_frame.text = chart.unitLabel

        for paragraph in value_axis.axis_title.text_frame.paragraphs:
            for run in paragraph.runs:
                run.font.name = "Aptos"
                run.font.size = Pt(14)

    pptx_chart.category_axis.tick_labels.font.name = "Aptos"
    pptx_chart.category_axis.tick_labels.font.size = Pt(14)

    pptx_chart.value_axis.tick_labels.font.name = "Aptos"
    pptx_chart.value_axis.tick_labels.font.size = Pt(14)

    if pptx_chart.legend:
        pptx_chart.legend.font.name = "Aptos"
        pptx_chart.legend.font.size = Pt(14)

    # For series charts, color each series.
    for i, series in enumerate(pptx_chart.series):
        fill = series.format.fill
        fill.solid()
        fill.fore_color.rgb = series_colors[i % len(series_colors)]


def format_pie_chart(pptx_chart: Chart, series_colors: list[RGBColor]) -> None:
    """Pie chart function: formats the legend and applies coloring to the pie slices."""
    if pptx_chart.legend:
        pptx_chart.legend.font.name = "Aptos"
        pptx_chart.legend.font.size = Pt(14)

    # For pie charts, colors are applied to each point (slice) in the first (and only) series.
    for i, point in enumerate(pptx_chart.series[0].points):
        fill = point.format.fill
        fill.solid()
        fill.fore_color.rgb = series_colors[i % len(series_colors)]


def add_image(
    prs: Presentation,
    slide: Slide,
    slide_dimensions: SlideDimensions,
    export_node: ExportNode,
    exportable_image: ExportableImageSchema,
) -> None:
    """
    Adds an image to the given slide using either an "object-fit: contain" or "object-fit: cover" style.
    - Contain: the image is scaled to fit entirely inside the container (no cropping).
    - Cover: the shape is sized to the container, the image is scaled to at least fill that shape,
      and any overflow is cropped.
    """
    left_bound, top_bound, container_width, container_height = (
        get_bounds_in_slide_for_export_node(prs, slide_dimensions, export_node)
    )

    img_bytes = base64.b64decode(exportable_image.image_b64)
    img_stream = io.BytesIO(img_bytes)

    PX_TO_EMU = 9525
    image_width_emu = exportable_image.width_px * PX_TO_EMU
    image_height_emu = exportable_image.height_px * PX_TO_EMU

    if exportable_image.objectFit == ObjectFit.contain:
        #
        # "contain" - scale image so it all fits within container, center it,
        # and let the shape's bounding box match the scaled image size.
        #
        scale = min(
            container_width / image_width_emu, container_height / image_height_emu
        )
        rendered_width = int(image_width_emu * scale)
        rendered_height = int(image_height_emu * scale)

        # Center the shape in the container
        offset_x = (container_width - rendered_width) // 2
        offset_y = (container_height - rendered_height) // 2

        shape_left = left_bound + offset_x
        shape_top = top_bound + offset_y
        shape_width = rendered_width
        shape_height = rendered_height

        # Add picture shape; no cropping needed for "contain"
        picture = slide.shapes.add_picture(
            img_stream,
            Emu(shape_left),
            Emu(shape_top),
            width=Emu(shape_width),
            height=Emu(shape_height),
        )

    elif exportable_image.objectFit == ObjectFit.cover:
        #
        # "cover" - the shape's bounding box is exactly the container size,
        # the image is scaled so that it at least covers that shape,
        # then we crop any overflow.
        #
        shape_left = left_bound
        shape_top = top_bound
        shape_width = container_width
        shape_height = container_height

        # 1) Add the picture shape sized exactly to the container
        picture = slide.shapes.add_picture(
            img_stream,
            Emu(shape_left),
            Emu(shape_top),
            width=Emu(shape_width),
            height=Emu(shape_height),
        )

        # 2) Figure out how much we need to scale the image so it fully covers the shape
        scale_x = shape_width / float(image_width_emu)
        scale_y = shape_height / float(image_height_emu)
        scale = max(scale_x, scale_y)  # cover => pick the larger scale factor

        # The image's "would-be" scaled size
        scaled_width = image_width_emu * scale
        scaled_height = image_height_emu * scale

        # 3) Center the scaled image in the shape
        # If scaled_width > shape_width, we crop the left/right edges equally
        # If scaled_height > shape_height, we crop the top/bottom edges equally
        #
        # Crop values in python-pptx are fractions of the shape's current dimension
        # (0.0 to 1.0). E.g. crop_left=0.1 means 10% of the shape's width is cut off from the left.
        #
        #   extra_width = scaled_width - shape_width  (in EMUs)
        #   fraction_to_crop = extra_width / scaled_width
        #   crop_left = crop_right = fraction_to_crop / 2
        #
        # Similarly for top/bottom.

        # Horizontal crop
        if scaled_width > shape_width:
            extra_w = scaled_width - shape_width
            # fraction of the *scaled* image to crop from each side
            crop_left = (extra_w / 2.0) / scaled_width
            crop_right = crop_left
        else:
            # no horizontal cropping needed
            crop_left = 0.0
            crop_right = 0.0

        # Vertical crop
        if scaled_height > shape_height:
            extra_h = scaled_height - shape_height
            crop_top = (extra_h / 2.0) / scaled_height
            crop_bottom = crop_top
        else:
            crop_top = 0.0
            crop_bottom = 0.0

        # 4) Apply the crop fractions
        picture.crop_left = crop_left
        picture.crop_right = crop_right
        picture.crop_top = crop_top
        picture.crop_bottom = crop_bottom

    else:
        raise ValueError(f"Unsupported objectFit style: {exportable_image.objectFit}")


def add_content_to_slide(
    prs: Presentation,
    slide: Slide,
    export_data: ExportPptxSchema,
    export_node: ExportNode,
) -> None:
    if isinstance(export_node.content, ExportableTextSchema):
        return add_text_content_to_slide(
            prs, slide, export_data.slideDimensions, export_node, export_node.content
        )
    if isinstance(export_node.content, ExportableParallelogramSchema):
        return add_parallelogram(
            prs, slide, export_data.slideDimensions, export_node, export_node.content
        )
    if isinstance(export_node.content, ExportableImageSchema):
        return add_image(
            prs, slide, export_data.slideDimensions, export_node, export_node.content
        )
    if isinstance(export_node.content, ExportableTextV2Schema):
        return add_textv2_content_to_slide(
            prs, slide, export_data.slideDimensions, export_node, export_node.content
        )
    if export_node.content.chart and isinstance(
        export_node.content.chart.root, TableV2SchemaWithPlaceholders
    ):
        return add_table_content_to_slide(
            prs,
            slide,
            export_data.slideDimensions,
            export_node,
            export_node.content.chart.root,
        )
    elif export_node.content.chart and isinstance(
        export_node.content.chart.root, PlotSchemaWithPlaceholders
    ):
        return add_chart_to_slide(
            prs,
            slide,
            export_data,
            export_node,
            export_node.content.chart.root,
        )
    elif (
        export_node.content.format == FormatSchema.paragraphs
        or export_node.content.format == FormatSchema.bullet_points
    ):
        exportable_text = ExportableTextSchema(
            text=export_node.content.content, level=Level("text")
        )
        return add_text_content_to_slide(
            prs, slide, export_data.slideDimensions, export_node, exportable_text
        )
    print("UNHANDLED EXPORT NODE", export_node, export_node.content)
