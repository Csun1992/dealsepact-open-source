export const MIME_TYPES = {
  TEXT: {
    PLAIN: "text/plain",
    HTML: "text/html",
    CSS: "text/css",
    CSV: "text/csv",
  },
  APPLICATION: {
    JSON: "application/json",
    JAVASCRIPT: "application/javascript",
    PDF: "application/pdf",
    XML: "application/xml",
    ZIP: "application/zip",
    ZIP_X_COMPRESSED: "application/x-zip-compressed",
    ZIP_MULTIPART: "multipart/x-zip",
    ZIP_COMPRESSED: "application/x-compressed",
    OCTET_STREAM: "application/octet-stream",
    MSWORD: "application/msword", // .doc
    MSEXCEL: "application/vnd.ms-excel", // .xls
    MSPPT: "application/vnd.ms-powerpoint", // .ppt
    OOXML_WORD:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
    OOXML_EXCEL:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
    OOXML_PPT:
      "application/vnd.openxmlformats-officedocument.presentationml.presentation", // .pptx
  },
  IMAGE: {
    PNG: "image/png",
    JPEG: "image/jpeg",
    GIF: "image/gif",
    SVG: "image/svg+xml",
    WEBP: "image/webp",
    TIFF: "image/tiff",
    WMF: "image/wmf",
    X_WMF: "image/x-wmf",
    BMP: "image/bmp",
    X_MS_BMP: "image/x-ms-bmp",
    JPG__INFORMAL_MIME_TYPE_DO_NOT_USE: "image/jpg",
  },
  AUDIO: {
    MPEG: "audio/mpeg",
    OGG: "audio/ogg",
    WAV: "audio/wav",
  },
  VIDEO: {
    MP4: "video/mp4",
    WEBM: "video/webm",
    OGG: "video/ogg",
  },
  FONT: {
    WOFF: "font/woff",
    WOFF2: "font/woff2",
    TTF: "font/ttf",
    OTF: "font/otf",
  },
};

export function isZip(mimeType: string) {
  return (
    mimeType === MIME_TYPES.APPLICATION.ZIP ||
    mimeType === MIME_TYPES.APPLICATION.ZIP_COMPRESSED ||
    mimeType === MIME_TYPES.APPLICATION.ZIP_MULTIPART ||
    mimeType === MIME_TYPES.APPLICATION.ZIP_X_COMPRESSED
  );
}

export function isWord(mimeType: string) {
  return mimeType === MIME_TYPES.APPLICATION.OOXML_WORD;
}

export function isNonRootWebpage(mimeType: string) {
  return mimeType === "WEBPAGE";
}

export function isImage(mimeType: string) {
  return Object.values(MIME_TYPES.IMAGE).includes(mimeType);
}

export type MimeTypeCategory = keyof typeof MIME_TYPES;
export type MimeType =
  (typeof MIME_TYPES)[MimeTypeCategory][keyof (typeof MIME_TYPES)[MimeTypeCategory]];

export const PDF_SIMILAR_DOC_TYPES: string[] = [
  MIME_TYPES.APPLICATION.PDF,
  MIME_TYPES.TEXT.PLAIN,
  MIME_TYPES.TEXT.CSV,
];

export const MIME_TYPE_ROOT_WEBPAGE = "ROOT_WEBPAGE";
export const MIME_TYPE_WEBPAGE = "WEBPAGE";
export const WEBSITE_MIME_TYPES = [MIME_TYPE_WEBPAGE, MIME_TYPE_ROOT_WEBPAGE];

export const PDF_QA_FILE_TYPE =
  PDF_SIMILAR_DOC_TYPES.concat(WEBSITE_MIME_TYPES);
