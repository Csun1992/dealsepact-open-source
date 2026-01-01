import { useSlideTheme } from "../pptx-editor-utils";
import ContactSlideGradient from "./contact-slides/contact-slide-gradient";
import ContactSlideBlocky from "./contact-slides/contact-slide-blocky";

export default function ContactSlide({
  slideScale,
  slideNumber,
}: {
  slideScale: number;
  slideNumber: number;
}) {
  const theme = useSlideTheme();

  if (theme.name === "gradient") {
    return (
      <ContactSlideGradient slideNumber={slideNumber} slideScale={slideScale} />
    );
  } else {
    return (
      <ContactSlideBlocky slideNumber={slideNumber} slideScale={slideScale} />
    );
  }
}
