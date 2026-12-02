
function ModalContent({ modalType, selectedGroup, initialData }) {
	switch (modalType) {
		case "group":
			return (
				<>
					<label>Название группы</label>
					<input
						type="text"
						name="groupName"
						placeholder="Например, ИС-21"
						defaultValue={initialData?.name || ""}
						required
					/>
				</>
			);

		case "student":
			return (
				<>
					<label>ФИО студента</label>
					<input
						type="text"
						name="full_name"
						defaultValue={initialData?.user?.full_name || ""}
						required
					/>

					<label>Email</label>
					<input
						type="email"
						name="email"
						defaultValue={initialData?.user?.email || ""}
						required
					/>

					<label>Логин</label>
					<input
						type="text"
						name="login"
						defaultValue={initialData?.user?.login || ""}
						required
					/>

					<label>
						Пароль {initialData && "(оставьте пустым, чтобы не менять)"}
					</label>
					<input
						type="password"
						name="password"
						required={!initialData}
					/>

					<input
						type="hidden"
						name="group_id"
						value={selectedGroup?.id || ""}
					/>
				</>
			);

		case "teacher":
			return (
				<>
					<label>ФИО преподавателя</label>
					<input
						type="text"
						name="full_name"
						defaultValue={initialData?.user?.full_name || ""}
						required
					/>

					<label>Email</label>
					<input
						type="email"
						name="email"
						defaultValue={initialData?.user?.email || ""}
						required
					/>

					<label>Логин</label>
					<input
						type="text"
						name="login"
						defaultValue={initialData?.user?.login || ""}
						required
					/>

					<label>
						Пароль {initialData && "(оставьте пустым, чтобы не менять)"}
					</label>
					<input
						type="password"
						name="password"
						required={!initialData}
					/>
				</>
			);

		case "discipline":
			return (
				<>
					<label>Название дисциплины</label>
					<input
						type="text"
						name="name"
						placeholder="Например, Практика программирования"
						defaultValue={initialData?.name || ""}
						required
					/>
				</>
			);

		default:
			return null;
	}
}

export default ModalContent;
