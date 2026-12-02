import { useState } from "react";
import { Collapse } from "antd";
import Button from "../ui/Button";
import "./AdminCollapse.css";

export default function AdminCollapse({
	data,
	setModalType,
	setSelectedGroup,
	onEdit,
	onDelete,
}) {
	const [activeKey, setActiveKey] = useState("1");

	const items = [
		{
			key: "1",
			label: (
				<div className="collapse-header">
					<span>Группы</span>
					<Button
						className="btn"
						onClick={(event) => {
							event.stopPropagation();
							setSelectedGroup(null);
							onEdit ? setModalType("group") : setModalType("group");
						}}
					>
						Добавить
					</Button>
				</div>
			),
			children: data?.groups?.map((group) => (
				<div key={group.id} className="group-item">
					<div className="admin-item">
						<h3 className="group">{group.name}</h3>

						<div className="admin-item-actions">
							<Button onClick={() => onEdit("group", group)} className="btn btn-edit">Изменить</Button>
							<Button onClick={() => onDelete("group", group)} className="btn btn-remove">Удалить</Button>
						</div>
					</div>

					<Button
						onClick={() => {
							setSelectedGroup(group);
							setModalType("student");
						}}
						className="btn btn-edit"
					>
						Добавить студента
					</Button>

					<div>
						{group.students?.map((student) => (
							<div key={student.id} className="admin-item student-item">
								<div>
									<p>{student.user?.full_name}</p>
									<p>Логин: {student.user?.login}</p>
								</div>

								<div className="admin-item-actions">
									<Button onClick={() => onEdit("student", student)} className="btn btn-edit">
										Изменить
									</Button>
									<Button onClick={() => onDelete("student", student)} className="btn btn-remove">
										Удалить
									</Button>
								</div>
							</div>
						))}
					</div>
				</div>
			)),
		},
		{
			key: "2",
			label: (
				<div className="collapse-header">
					<span>Преподаватели</span>
					<Button
						className="btn"
						onClick={(event) => {
							event.stopPropagation();
							setModalType("teacher");
						}}
					>
						Добавить
					</Button>
				</div>
			),
			children: data?.teachers?.map((teacher) => (
				<div key={teacher.id} className="admin-item student-item item">
					<span>{teacher.user?.full_name}</span>

					<div className="admin-item-actions">
						<Button onClick={() => onEdit("teacher", teacher)} className="btn btn-edit">Изменить</Button>
						<Button onClick={() => onDelete("teacher", teacher)} className="btn btn-remove">
							Удалить
						</Button>
					</div>
				</div>
			)),
		},
		{
			key: "3",
			label: (
				<div className="collapse-header">
					<span>Дисциплины</span>
					<Button
						className="btn"
						onClick={(event) => {
							event.stopPropagation();
							setModalType("discipline");
						}}
					>
						Добавить
					</Button>
				</div>
			),
			children: data?.disciplines?.map((discipline) => (
				<div key={discipline.id} className="admin-item student-item item">
					<span>{discipline.name}</span>

					<div className="admin-item-actions">
						<Button onClick={() => onEdit("discipline", discipline)} className="btn btn-edit">
							Изменить
						</Button>
						<Button onClick={() => onDelete("discipline", discipline)} className="btn btn-remove">
							Удалить
						</Button>
					</div>
				</div>
			)),
		},
	];

	return (
		<Collapse
			accordion
			items={items}
			activeKey={activeKey}
			onChange={(key) => setActiveKey(key)}
			style={{ backgroundColor: "teal" }}
		/>
	);
}
