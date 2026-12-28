type Props = React.ComponentProps<"a"> & { quiet?: boolean };

/** The one button style of the site, as a link. For <button> use the same classes: "btn" or "btn btn-quiet". */
export function ActionLink({ quiet, className = "", href, ...rest }: Props) {
  const outside = href?.startsWith("http");
  return (
    <a
      href={href}
      className={`btn ${quiet ? "btn-quiet" : ""} ${className}`}
      {...(outside ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    />
  );
}
