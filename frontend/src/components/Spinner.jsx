function Spinner({ text = "Loading..." }) {
  return (
    <div className="spinner-wrap">
      <div className="spinner"></div>
      <p className="muted">{text}</p>
    </div>
  );
}

export default Spinner;