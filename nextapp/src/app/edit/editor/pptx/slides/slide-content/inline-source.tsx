export default function InlineSource({
  sourceId,
  onClick,
}: {
  sourceId: number;
  onClick: (sourceId: number) => void;
}) {
  return (
    <sup
      className="cursor-pointer text-[11px] text-clickable hover:text-clickablehover"
      onClick={() => onClick(sourceId)}
    >{`[${sourceId}]`}</sup>
  );
}

function parseBracketNumbers(input: string): number[] {
  // This regex will find one or more digits anywhere in the string.
  const matches = input.match(/\d+/g);
  // If no matches are found, return an empty array.
  return matches ? matches.map((num) => parseInt(num, 10)) : [];
}

function InlineSourcesFromString({
  sourceString,
  onClick,
}: {
  sourceString: string;
  onClick: (sourceId: number) => void;
}) {
  const sourceIds = parseBracketNumbers(sourceString);
  return (
    <>
      {sourceIds.map((id, index) => (
        <InlineSource key={index} sourceId={id} onClick={onClick} />
      ))}
    </>
  );
}

export function RehypeInlineSource({
  childProps,
  onClick,
}: {
  childProps: JSX.IntrinsicElements["sup"];
  onClick: (sourceId: number) => void;
}) {
  const { children } = childProps;
  if (typeof children === "string") {
    return (
      <InlineSourcesFromString sourceString={children} onClick={onClick} />
    );
  }
  if (
    children != null &&
    typeof children === "object" &&
    Symbol.iterator in children &&
    typeof children[Symbol.iterator] === "function"
  ) {
    return Array.from(children).map((c, index) => (
      <RehypeInlineSource
        key={index}
        childProps={{ ...childProps, children: c }}
        onClick={onClick}
      />
    ));
  }

  console.error("FAILED TO RENDERIN SUP", childProps);

  return null;
}
