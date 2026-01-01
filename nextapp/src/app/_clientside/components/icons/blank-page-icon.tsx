import { cn } from "../../utils/style-util";

export default function BlankPageIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-8 w-8", className)}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 96 96"
      fill="#FFF"
      strokeMiterlimit="10"
      strokeWidth="2"
    >
      {/* Outer page shape */}
      <path
        stroke="#979593"
        d="M67.1716,7H27c-1.1046,0-2,0.8954-2,2v78
           c0,1.1046,0.8954,2,2,2h58c1.1046,0,2-0.8954,2-2V26.8284
           c0-0.5304-0.2107-1.0391-0.5858-1.4142L68.5858,7.5858
           C68.2107,7.2107,67.702,7,67.1716,7z"
      />
      {/* Folded corner */}
      <path
        fill="none"
        stroke="#979593"
        d="M67,7v18c0,1.1046,0.8954,2,2,2h18"
      />
    </svg>
  );
}
