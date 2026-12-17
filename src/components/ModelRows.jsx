export default function ModelRows({ api: a }) {
  return (
    <>
      <div className="mod"><span className="b free">Free</span><span>{a.fm}</span></div>
      {a.pm ? <div className="mod"><span className="b paid">Paid</span><span>{a.pm}</span></div> : null}
    </>
  );
}
