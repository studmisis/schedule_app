import { useContext, useEffect, useState } from "react";
import { connect } from "../../icons";
import UserContext from "../../context/UserContext";
import Button from "../ui/Button";

export default function NearestLesson({ lesson }) {
	const { user } = useContext(UserContext);
	const [now, setNow] = useState(() => new Date());

	const isTeacher = user?.role === "teacher";

	useEffect(() => {
		const interval = setInterval(() => {
			setNow(new Date());
		}, 30 * 1000);

		return () => clearInterval(interval);
	}, []);

	if (!lesson) {
		return (
			<div className="nearest-lesson">
				<h3>Ближайшее занятие</h3>
				<p>Предстоящих занятий нет</p>
			</div>
		);
	}

	const start = new Date(`${lesson.date}T${lesson.start_time}`);
	const end = new Date(`${lesson.date}T${lesson.end_time}`);

	const canJoin =
		now >= new Date(start.getTime() - 10 * 60 * 1000) && now <= end;

	const formattedDate = start.toLocaleDateString("ru-RU", {
		day: "numeric",
		month: "long",
		year: "numeric",
	});

	const handleJoin = () => {
		if (canJoin && lesson.join_url) {
			window.open(lesson.join_url, "_blank", "noopener,noreferrer");
		}
	};

	return (
		<div className="nearest-lesson">
			<h3>Ближайшее занятие</h3>

			<p>Дисциплина — {lesson.discipline?.name || "Не указана"}</p>

			{isTeacher && <p>Группа — {lesson.group?.name || "Не указана"}</p>}

			<p>Дата — {formattedDate}</p>

			<p>
				Время — {lesson.start_time.slice(0, 5)}–{lesson.end_time.slice(0, 5)}
			</p>

			<Button
				className="lesson-action-button"
				onClick={handleJoin}
				disabled={!canJoin || !lesson.join_url}
			>
				<img className="lesson-details-icon" src={connect} alt="" />
				Подключиться
			</Button>

			{!canJoin && <small>Доступ будет за 10 минут до начала занятия</small>}
		</div>
	);
}
