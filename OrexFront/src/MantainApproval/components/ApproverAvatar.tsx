import { initials } from "@/lib/format";

interface ApproverAvatarProps {
  nome: string;
  className?: string;
  title?: string;
}

export default function ApproverAvatar({ nome, className = "w-10 h-10 text-sm", title }: ApproverAvatarProps) {
  return (
    <span
      title={title ?? nome}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-blue-800 font-semibold text-white ${className}`}
    >
      {initials(nome)}
    </span>
  );
}
