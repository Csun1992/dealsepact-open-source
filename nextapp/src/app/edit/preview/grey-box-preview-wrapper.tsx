export default function GreyBoxPreviewWrapper(props: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-full overflow-y-auto bg-[#EDEDED]">
      <div className="w-full p-12">{props.children}</div>
    </div>
  );
}
