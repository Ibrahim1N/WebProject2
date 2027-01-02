function StatTiles({ stats }) {
  return (
    <dl className="stats">
      {stats.map(({ label, value }) => (
        <div key={label} className="stat">
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export default StatTiles
