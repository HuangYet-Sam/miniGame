import { Metadata } from "next";

export const metadata: Metadata = {
  title: "登录 | Mini Game Plus+++挑战赛",
  description: "登录账户访问更多功能",
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}