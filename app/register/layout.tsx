import { Metadata } from "next";

export const metadata: Metadata = {
  title: "注册 | Mini Game Plus+++挑战赛",
  description: "创建新账户加入Mini Game Plus+++挑战赛",
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}