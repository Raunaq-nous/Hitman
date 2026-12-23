import Image from "next/image";

export type FieldPicture = "hero" | "frozen" | "shadow" | "five" | "crew" | "book" | "stadium" | "board" | "eleven" | "tunnel" | "lost" | "fork" | "scale" | "opener" | "closer" | "architect" | "professor" | "iceman";

/** A picture from public/field. Always decorative: the words beside it say everything it shows. */
export function FieldImage({ name, sizes = "100vw", priority = false }: { name: FieldPicture; sizes?: string; priority?: boolean }): React.JSX.Element {
  return <Image src={`/field/${name}.webp`} alt="" fill sizes={sizes} priority={priority} className="field-img" />;
}

/** The top of every page: the field at night, the title on it, and whatever the page needs you to see first. */
export function PageHead({ title, lead, kicker, picture, size = "page", children }: {
  title: React.ReactNode; lead?: React.ReactNode; kicker?: React.ReactNode; picture: FieldPicture;
  /** page: a band; tall: the opening of the site; slim: reading pages */
  size?: "page" | "tall" | "slim"; children?: React.ReactNode;
}): React.JSX.Element {
  return (
    <header className="ph on-field" data-size={size}>
      <div className="ph-pic" data-pic={picture} aria-hidden="true"><FieldImage name={picture} priority /></div>
      <div className="ph-in">
        {kicker && <p className="ph-kicker">{kicker}</p>}
        <h1>{title}</h1>
        {lead && <p className="ph-lead">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
