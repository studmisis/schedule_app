
import express from 'express';
import bcrypt from 'bcrypt';
import db from '../../../../db/models/index.js';
import { verifyAccessToken } from '../../../middlewares/verifyTokens.js';
import { checkRole } from '../../../middlewares/checkRole.js';

const { sequelize, Sequelize, User, Teacher, Lesson } = db;

const router = express.Router();

router.use(verifyAccessToken, checkRole('admin'));

// Получить всех преподавателей
router.get('/', async (req, res) => {
  try {
    const teachers = await Teacher.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'login', 'email', 'full_name'],
      }],
    });

    return res.status(200).json(teachers);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Ошибка при загрузке преподавателей' });
  }
});

// Создать преподавателя
router.post('/', async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { full_name, email, login, password } = req.body;

    const name = full_name?.trim();
    const normalizedEmail = email?.trim().toLowerCase();
    const normalizedLogin = login?.trim();

    if (!name || !normalizedEmail || !normalizedLogin || !password?.trim()) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Необходимо заполнить все поля' });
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
      role: 'teacher',
    }, { transaction });

    const teacher = await Teacher.create({
      user_id: user.id,
      full_name: name,
    }, { transaction });

    await transaction.commit();

    return res.status(201).json({
      message: 'Преподаватель успешно создан',
      teacher,
    });
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();

    console.error(error);
    return res.status(500).json({ message: 'Ошибка при создании преподавателя' });
  }
});

// Изменить преподавателя
router.patch('/:id', async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const teacher = await Teacher.findByPk(req.params.id, {
      include: [{ model: User, as: 'user' }],
      transaction,
    });

    if (!teacher) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Преподаватель не найден' });
    }

    const { full_name, email, login, password } = req.body;

    const userUpdates = {};
    const teacherUpdates = {};

    if (full_name !== undefined) {
      const name = full_name.trim();

      if (!name) {
        await transaction.rollback();
        return res.status(400).json({ message: 'ФИО не может быть пустым' });
      }

      userUpdates.full_name = name;
      teacherUpdates.full_name = name;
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
          id: { [Sequelize.Op.ne]: teacher.user_id },
        },
        transaction,
      });

      if (duplicate) {
        await transaction.rollback();
        return res.status(409).json({ message: 'Логин или email уже используются' });
      }
    }

    await teacher.user.update(userUpdates, { transaction });
    await teacher.update(teacherUpdates, { transaction });

    await transaction.commit();

    return res.status(200).json({ message: 'Преподаватель изменён' });
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();

    console.error(error);
    return res.status(500).json({ message: 'Ошибка при изменении преподавателя' });
  }
});

// Удалить преподавателя
router.delete('/:id', async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const teacher = await Teacher.findByPk(req.params.id, { transaction });

    if (!teacher) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Преподаватель не найден' });
    }

    const lessonsCount = await Lesson.count({
      where: { teacher_id: teacher.id },
      transaction,
    });

    if (lessonsCount) {
      await transaction.rollback();
      return res.status(409).json({
        message: 'Нельзя удалить преподавателя, у которого есть занятия',
      });
    }

    await User.destroy({
      where: { id: teacher.user_id },
      transaction,
    });

    await transaction.commit();

    return res.status(200).json({ message: 'Преподаватель успешно удалён' });
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();

    console.error(error);
    return res.status(500).json({ message: 'Ошибка при удалении преподавателя' });
  }
});

export default router;
