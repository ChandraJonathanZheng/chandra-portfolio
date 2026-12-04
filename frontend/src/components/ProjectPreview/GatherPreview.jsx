/** Editable HTML/CSS illustration of the concept, not a functional task manager. */
export function GatherPreview() {
  const columns = [
    { title: 'Planned', tasks: ['Website refresh', 'Design system'] },
    { title: 'In progress', tasks: ['Build the dashboard', 'Connect the API'] },
  ];

  return (
    <div className="preview-window gather-preview">
      <div className="preview-bar"><span>gather</span><span>Workspace</span></div>
      <p className="preview-title">A little more focus.</p>
      <div className="gather-preview__board">
        {columns.map((column) => (
          <div className="gather-preview__column" key={column.title}>
            <p className="gather-preview__label">{column.title}</p>
            {column.tasks.map((task) => <div className="gather-preview__task" key={task}>{task}</div>)}
          </div>
        ))}
      </div>
    </div>
  );
}
