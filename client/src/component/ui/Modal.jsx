import { useEffect } from "react";
import Button from "./Button";
import "./Modal.css";

export default function Modal({
	title,
	children,
	onClose,
	onSubmit,
	loading = false,
	submitText = "Добавить",
}) {
	useEffect(() => {
		document.body.style.overflow = "hidden";

		return () => {
			document.body.style.overflow = "";
		};
	}, []);

	return (
		<div className="modal-overlay" onClick={onClose}>
			<div className="modal" onClick={(event) => event.stopPropagation()}>
				<div className="modal-header">
					<h2>{title}</h2>

					<button className="modal-close" type="button" onClick={onClose}>
						×
					</button>
				</div>

				<form onSubmit={onSubmit}>
					<div className="modal-content">{children}</div>

					<div className="modal-actions">
						<Button type="button" onClick={onClose}>
							Отмена
						</Button>

						<Button type="submit" disabled={loading}>
							{loading ? "Подождите..." : submitText}
						</Button>
					</div>
				</form>
			</div>
		</div>
	);
}
