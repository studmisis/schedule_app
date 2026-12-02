import { useContext } from "react";
import UserContext from "../../context/UserContext";
import NearestLesson from "./NearestLesson";
import "./ScheduleProfile.css";

export default function ScheduleProfile({ lesson }) {
	const { user } = useContext(UserContext);

	const isStudent = user?.role === "student";

	const nameParts = user?.full_name?.trim().split(/\s+/) || [];

	const initials =
		nameParts.length >= 2
			? `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase()
			: nameParts[0]?.slice(0, 2).toUpperCase() || "?";

	return (
		<div className="schedule-profile">
			<div className="schedule-profile-card">
				<div className="profile-photo">
					<span>{initials}</span>
				</div>

				<div className="profile-info">
					<p className="profile-name">{user?.full_name}</p>

					{isStudent && (
						<p className="profile-group">
							Студент группы: {" "}
							{user?.student?.group?.name || "Группа не указана"}
						</p>
					)}

					<p className="profile-email">Почта: {user?.email}</p>
				</div>

				<div className="profile-nearest-lesson">
					<NearestLesson lesson={lesson} />
				</div>
			</div>
		</div>
	);
}
