
import express from 'express';
import bcrypt from 'bcrypt';
import db from '../../../../db/models/index.js';
import { verifyAccessToken } from '../../../middlewares/verifyTokens.js';
import { checkRole } from '../../../middlewares/checkRole.js';

const { sequelize, Sequelize, User, Student, Group, Lesson } = db;

const router = express.Router();

router.use(verifyAccessToken, checkRole('admin'));

// Получить всех студентов
router.get('/', async (req, res) => {
  try {
    const students = await Student.findAll({
      include: [
        { model: User, as: 'user', attributes: ['id', 'login', 'email', 'full_name'] },
        { model: Group, as: 'group' },
      ],
    });

    return res.status(200).json(students);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при загрузке студентов' });
  }
});

// Создать студента
router.post('/', async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { full_name, email, login, password, group_id } = req.body;

    const name = full_name?.trim();
    const normalizedEmail = email?.trim().toLowerCase();
    const normalizedLogin = login?.trim();

    if (!name || !normalizedEmail || !normalizedLogin || !password?.trim() || !group_id) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Необходимо заполнить все поля' });
    }

    const group = await Group.findByPk(group_id, { transaction });

    if (!group) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Группа не найдена' });
    }

    const existingUser = await User.findOne({
      where: {
        [Sequelize.Op.or]: [
          { login: normalizedLogin },
          { email: normalizedEmail },
        ],
      },
      transaction,
    });

    if (existingUser) {
      await transaction.rollback();
      return res.status(409).json({
        message: 'Пользователь с таким логином или email уже существует',
      });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      full_name: name,
      email: normalizedEmail,
      login: normalizedLogin,
      password_hash,
      role: 'student',
    }, { transaction });

    const student = await Student.create({
      user_id: user.id,
      group_id: group.id,
    }, { transaction });

    await transaction.commit();

    return res.status(201).json({
      message: 'Студент успешно создан',
      student,
    });
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();

    console.error(error);
    return res.status(500).json({ message: 'Ошибка при создании студента' });
  }
});

// Изменить студента
router.patch('/:id', async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const student = await Student.findByPk(req.params.id, {
      include: [{ model: User, as: 'user' }],
      transaction,
    });

    if (!student) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Студент не найден' });
    }

    const { full_name, email, login, password, group_id } = req.body;

    const userUpdates = {};

    if (full_name !== undefined) {
      const name = full_name.trim();

      if (!name) {
        await transaction.rollback();
        return res.status(400).json({ message: 'ФИО не может быть пустым' });
      }

      userUpdates.full_name = name;
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();

      if (!normalizedEmail) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Email не может быть пустым' });
      }

      userUpdates.email = normalizedEmail;
    }

    if (login !== undefined) {
      const normalizedLogin = login.trim();

      if (!normalizedLogin) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Логин не может быть пустым' });
      }

      userUpdates.login = normalizedLogin;
    }

    if (password !== undefined) {
      if (!password.trim()) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Пароль не может быть пустым' });
      }

      userUpdates.password_hash = await bcrypt.hash(password, 10);
    }

    if (email !== undefined || login !== undefined) {
      const duplicate = await User.findOne({
        where: {
          [Sequelize.Op.or]: [
            ...(email !== undefined ? [{ email: userUpdates.email }] : []),
            ...(login !== undefined ? [{ login: userUpdates.login }] : []),
          ],
          id: { [Sequelize.Op.ne]: student.user_id },
        },
        transaction,
      });

      if (duplicate) {
        await transaction.rollback();
        return res.status(409).json({ message: 'Логин или email уже используются' });
      }
    }

    if (group_id !== undefined) {
      const group = await Group.findByPk(group_id, { transaction });

      if (!group) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Группа не найдена' });
      }

      await student.update({ group_id: group.id }, { transaction });
    }

    await student.user.update(userUpdates, { transaction });

    await transaction.commit();

    return res.status(200).json({ message: 'Данные студента изменены' });
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();

    console.error(error);
    return res.status(500).json({ message: 'Ошибка при изменении студента' });
  }
});

// Удалить студента
router.delete('/:id', async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const student = await Student.findByPk(req.params.id, { transaction });

    if (!student) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Студент не найден' });
    }

    const lessonsCount = await Lesson.count({
      where: { group_id: student.group_id },
      transaction,
    });

    // Удаляем запись студента и его учётную запись
    await student.destroy({ transaction });

    await User.destroy({
      where: { id: student.user_id },
      transaction,
    });

    await transaction.commit();

    return res.status(200).json({ message: 'Студент успешно удалён' });
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();

    console.error(error);
    return res.status(500).json({ message: 'Ошибка при удалении студента' });
  }
});

export default router;
