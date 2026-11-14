type Props = {
  text: string;
};

export function AboutParagraph({ text }: Props) {
  return (
    <p className="max-w-xl text-lg leading-8 text-[var(--text-muted)]">{text}</p>
  );
}
