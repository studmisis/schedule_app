import { useEffect, useState } from "react";
import api from "../../services/api";
import Modal from "../ui/Modal";

export default function LessonModal({ date, lesson, onClose, onSaved }) {
	const isEditing = Boolean(lesson);
	const lessonDate = lesson?.date || date || "";

	const [disciplines, setDisciplines] = useState([]);
	const [teachers, setTeachers] = useState([]);
	const [groups, setGroups] = useState([]);

	const [selectedDiscipline, setSelectedDiscipline] = useState(
		String(lesson?.discipline_id || lesson?.discipline?.id || ""),
	);

	const [selectedTeacher, setSelectedTeacher] = useState(
		String(lesson?.teacher_id || lesson?.teacher?.id || ""),
	);

	const [selectedGroup, setSelectedGroup] = useState(
		String(lesson?.group_id || lesson?.group?.id || ""),
	);

	const [loadingData, setLoadingData] = useState(false);
	const [saving, setSaving] = useState(false);
	const [deleting, setDeleting] = useState(false);
	const [error, setError] = useState("");
	const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

	useEffect(() => {
		const getData = async () => {
			setLoadingData(true);

			try {
				const [disciplinesRes, teachersRes, groupsRes] = await Promise.all([
					api.get("/admin/disciplines"),
					api.get("/admin/teachers"),
					api.get("/admin/groups"),
				]);

				setDisciplines(disciplinesRes.data);
				setTeachers(teachersRes.data);
				setGroups(groupsRes.data);
			} catch (error) {
				console.error("Ошибка загрузки данных:", error);
				setError("Не удалось загрузить данные формы");
			} finally {
				setLoadingData(false);
			}
		};

		getData();
	}, []);

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError("");

		const formData = new FormData(event.currentTarget);
		const data = Object.fromEntries(formData.entries());

		data.group_id = Number(data.group_id);
		data.discipline_id = Number(data.discipline_id);
		data.teacher_id = Number(data.teacher_id);

		setSaving(true);

		try {
			if (isEditing) {
				await api.patch(`/admin/lessons/${lesson.id}`, data);
			} else {
				await api.post("/admin/lessons", data);
			}

			await onSaved();
			onClose();
		} catch (error) {
			console.error("Ошибка сохранения занятия:", error);

			setError(error.response?.data?.message || "Не удалось сохранить занятие");
		} finally {
			setSaving(false);
		}
	};

	const handleDelete = async () => {
		setError("");
		setDeleting(true);

		try {
			await api.delete(`/admin/lessons/${lesson.id}`);

			await onSaved();
			onClose();
		} catch (error) {
			console.error("Ошибка удаления занятия:", error);

			setError(error.response?.data?.message || "Не удалось удалить занятие");
		} finally {
			setDeleting(false);
		}
	};

	return (
		<>
			<Modal
				title={isEditing ? "Редактировать занятие" : "Добавить занятие"}
				onClose={onClose}
				onSubmit={handleSubmit}
				submitText={isEditing ? "Сохранить" : "Добавить"}
				loading={loadingData || saving || deleting}
			>
				{error && <p className="form-error">{error}</p>}

				<label htmlFor="lesson-date">Дата занятия</label>
				<input
					id="lesson-date"
					type="date"
					name="date"
					defaultValue={lessonDate}
					required
				/>

				<label htmlFor="lesson-discipline">Дисциплина</label>
				<select
					id="lesson-discipline"
					name="discipline_id"
					value={selectedDiscipline}
					onChange={(event) => setSelectedDiscipline(event.target.value)}
					required
				>
					<option value="" disabled>
						Выберите дисциплину
					</option>

					{disciplines.map((discipline) => (
						<option key={discipline.id} value={String(discipline.id)}>
							{discipline.name}
						</option>
					))}
				</select>

				<label htmlFor="lesson-teacher">Преподаватель</label>
				<select
					id="lesson-teacher"
					name="teacher_id"
					value={selectedTeacher}
					onChange={(event) => setSelectedTeacher(event.target.value)}
					required
				>
					<option value="" disabled>
						Выберите преподавателя
					</option>

					{teachers.map((teacher) => (
						<option key={teacher.id} value={String(teacher.id)}>
							{teacher.full_name || teacher.user?.full_name}
						</option>
					))}
				</select>

				<label htmlFor="lesson-group">Группа</label>
				<select
					id="lesson-group"
					name="group_id"
					value={selectedGroup}
					onChange={(event) => setSelectedGroup(event.target.value)}
					required
				>
					<option value="" disabled>
						Выберите группу
					</option>

					{groups.map((group) => (
						<option key={group.id} value={String(group.id)}>
							{group.name}
						</option>
					))}
				</select>

				<label htmlFor="lesson-start">Время начала</label>
				<input
					id="lesson-start"
					type="time"
					name="start_time"
					defaultValue={lesson?.start_time || ""}
					required
				/>

				<label htmlFor="lesson-end">Время окончания</label>
				<input
					id="lesson-end"
					type="time"
					name="end_time"
					defaultValue={lesson?.end_time || ""}
					required
				/>

				<label htmlFor="lesson-topic">Тема занятия</label>
				<input
					id="lesson-topic"
					type="text"
					name="topic"
					defaultValue={lesson?.topic || ""}
				/>

				<label htmlFor="lesson-join-url">Ссылка на онлайн-занятие</label>
				<input
					id="lesson-join-url"
					type="url"
					name="join_url"
					defaultValue={lesson?.join_url || ""}
				/>

				<label htmlFor="lesson-recording-url">Ссылка на запись занятия</label>
				<input
					id="lesson-recording-url"
					type="url"
					name="recording_url"
					defaultValue={lesson?.recording_url || ""}
					placeholder="https://..."
				/>

				{isEditing && (
					<button
						type="button"
						onClick={() => setShowDeleteConfirm(true)}
						disabled={loadingData || saving || deleting}
					>
						Удалить занятие
					</button>
				)}
			</Modal>

			{showDeleteConfirm && (
				<Modal
					title="Удаление занятия"
					onClose={() => setShowDeleteConfirm(false)}
					submitText="Да, удалить"
					loading={deleting}
					onSubmit={(event) => {
						event.preventDefault();
						handleDelete();
					}}
				>
					<p>Это действие нельзя будет отменить.</p>
				</Modal>
			)}
		</>
	);
}
