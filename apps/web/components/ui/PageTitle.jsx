export default function PageTitle({
  title,
  description,
  className = "",
  titleClassName = "",
  descriptionClassName = "",
}) {
  return (
    <div className={className}>
      <h1
        className={`text-2xl font-bold tracking-tight text-foreground ${titleClassName}`}
      >
        {title}
      </h1>

      {description && (
        <p
          className={`mt-1 text-sm text-muted-foreground ${descriptionClassName}`}
        >
          {description}
        </p>
      )}
    </div>
  );
}