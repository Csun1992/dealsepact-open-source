import os
from copy import deepcopy
from io import BytesIO
from typing import Literal

from lxml import etree  # type: ignore
from pptx import Presentation, presentation
from pptx.enum.shapes import PP_PLACEHOLDER
from pptx.oxml import parse_xml
from pptx.slide import Slide

from app.ts_sync.generated.ExportPptxSchema import (
    ExportPptxSchema,
    Layout,
    SlideLayoutSchema,
)

from .slide_writer import add_content_to_slide

pptx_masters_dirpath = os.path.join(
    os.path.dirname(os.path.abspath(__file__)), "pptx_masters"
)

COVER_SLIDE = 0
TITLE_TEXT_SLIDE = 1
TITLE_50_50_SLIDE = 3
BLANK_SLIDE = 6


def update_theme_colors_oxml(
    prs: presentation.Presentation, new_colors: dict[str, str]
) -> None:
    """
    Update the theme colors in the given Presentation using pptx.oxml.

    :param prs: The Presentation object.
    :param new_colors: A dictionary mapping color names (e.g., "accent1") to hex color values. Valid color names are: dk1, lt1, dk2, lt2, accent1, ..., accent6
    """
    theme_part = None
    for rel in prs.part.rels.values():
        if "theme" in rel.reltype:
            theme_part = rel.target_part  # type: ignore
            break

    if theme_part is None:
        raise ValueError("No theme part found in the presentation.")

    theme_xml: bytes = theme_part.blob  # raw XML content
    theme_element: etree._Element = parse_xml(theme_xml)  # type: ignore

    nsmap: dict[str, str] = theme_element.nsmap
    clr_scheme = theme_element.find(".//a:clrScheme", namespaces=nsmap)
    if clr_scheme is None:
        raise ValueError("No clrScheme element found in the theme XML.")

    for color_elem in clr_scheme:
        # tags are: dk1, lt1, dk2, lt2, accent1, ..., accent6
        tag: str = etree.QName(color_elem).localname
        if tag not in new_colors:
            continue

        srgb = color_elem.find("a:srgbClr", namespaces=nsmap)
        if srgb is not None:
            srgb.set("val", new_colors[tag].strip("#"))

    # Convert the modified XML tree back to bytes.
    new_theme_xml: bytes = etree.tostring(
        theme_element,
        encoding="UTF-8",  # type: ignore
        xml_declaration=True,  # type: ignore
    )
    # Update the theme part's blob. Note: _blob is an internal attribute.
    theme_part._blob = new_theme_xml  # type: ignore


def get_slide_for_layout(
    prs: presentation.Presentation, layout: SlideLayoutSchema
) -> Slide:
    slide_type: Literal["content", "cover", "disclaimer"] = layout.root.slideType
    if slide_type == "content" or slide_type == "disclaimer":
        return prs.slides.add_slide(prs.slide_layouts[BLANK_SLIDE])
    elif slide_type == "cover":
        return prs.slides.add_slide(prs.slide_layouts[COVER_SLIDE])


def apply_slide_number(prs: presentation.Presentation, slide: Slide, slide_number: int):
    """
    Applies the slide master's slide-number placeholder to a given slide,
    replacing the placeholder text ("‹#›") with the actual slide number.

    Args:
        presentation: An instance of pptx.Presentation.
        slide: A slide (pptx.slide.Slide) to which the slide number should be applied.
    """  # noqa: RUF002
    # Get the slide-number placeholder from the slide master
    slide_number_placeholders = [
        ph
        for ph in prs.slide_master.placeholders
        if ph.ph_type == PP_PLACEHOLDER.SLIDE_NUMBER
    ]
    if not slide_number_placeholders:
        print("No slide number placeholder found in the slide master.")
        return

    master_placeholder = slide_number_placeholders[0]
    master_xml = master_placeholder.element  # This is the <p:sp> element.

    # Clone the master placeholder XML
    new_ph = deepcopy(master_xml)

    # Update the text in the <a:t> element inside <a:fld>
    # ns = {"a": "http://schemas.openxmlformats.org/drawingml/2006/main"}
    t_elements = new_ph.xpath(".//a:fld//a:t")
    if not t_elements:
        print("Could not find the text element in the placeholder XML.")
        return
    for t in t_elements:
        t.text = str(slide_number)

    # Append the new placeholder to the slide's shape tree
    slide.shapes._spTree.append(new_ph)  # type: ignore


def export_to_pptx(export_data: ExportPptxSchema) -> BytesIO:
    if export_data.theme.layout == Layout.field_4x3:
        filename = "dealspect1-master.pptx"
    elif export_data.theme.layout == Layout.a4:
        filename = "dealspect1-master-a4.pptx"
    else:
        raise ValueError("Unexpected layout for export", export_data.theme.layout)

    master_pptx_path = os.path.join(pptx_masters_dirpath, filename)
    prs = Presentation(master_pptx_path)

    update_theme_colors_oxml(
        prs,
        {
            "accent1": export_data.theme.colorSecondary,
            "dk2": export_data.theme.colorPrimary,
        },
    )

    for export_slide in sorted(
        export_data.exportSlides, key=lambda s: s.slideLayout.root.slideNumber
    ):
        slide = get_slide_for_layout(prs, export_slide.slideLayout)
        for export_node in export_slide.exportNodes:
            add_content_to_slide(prs, slide, export_data, export_node)

        if (
            export_slide.slideLayout.root.slideType == "content"
            or export_slide.slideLayout.root.slideType == "disclaimer"
        ):
            apply_slide_number(
                prs, slide, int(export_slide.slideLayout.root.slideNumber)
            )

    pptx_io = BytesIO()
    prs.save(pptx_io)
    pptx_io.seek(0)  # Reset the buffer position

    return pptx_io
