import Link from "next/link";
import { Equal } from "lucide-react";
export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="EqualDOM home">
      <span aria-hidden="true">
        <Equal size={22} strokeWidth={3} />
      </span>
      EqualDOM
    </Link>
  );
}
