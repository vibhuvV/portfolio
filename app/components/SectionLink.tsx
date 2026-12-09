import type { ComponentProps } from "react";
import { Link, useLocation } from "react-router";

type SectionLinkProps = Omit<ComponentProps<"a">, "href"> & {
  hash: string;
  pathname?: string;
};

export function SectionLink({ hash, pathname, ...props }: SectionLinkProps) {
  const current = useLocation();
  const destination = pathname ?? current.pathname;
  const search = destination === current.pathname ? current.search : "";

  return <Link to={{ pathname: destination, search, hash }} preventScrollReset {...props} />;
}
