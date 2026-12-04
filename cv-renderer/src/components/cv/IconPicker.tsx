import { icons, type LucideProps } from "lucide-react";
export function LucideByName({ name, ...p }: { name: string | undefined } & LucideProps) {
 const I = (name && icons[name as keyof typeof icons]) || icons.Dot; return <I {...p} />;
}
