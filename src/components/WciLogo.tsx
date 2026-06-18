import Image from "next/image";

type Props = {
  className?: string;
  priority?: boolean;
};

export function WciLogo({
  className = "h-9 w-auto sm:h-10",
  priority = false,
}: Props) {
  return (
    <Image
      src="/wci-logo.png"
      alt="World Cleanup Institute"
      width={188}
      height={80}
      className={`object-contain object-left ${className}`}
      priority={priority}
    />
  );
}
