import express from 'express';
import db from '../../../../db/models/index.js';
import { verifyAccessToken } from '../../../middlewares/verifyTokens.js';
import { checkRole } from '../../../middlewares/checkRole.js';

const { Group, Teacher, Student, User, Discipline } = db;

const router = express.Router();

router.get('/', verifyAccessToken, checkRole('admin'), async (req, res) => {
  try {
    const groups = await Group.findAll({
      include: [
        {
          model: Student,
          as: 'students',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'login', 'email', 'full_name'],
            },
          ],
        },
      ],
    });

    const teachers = await Teacher.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'login', 'email', 'full_name'],
        },
      ],
    });

    const disciplines = await Discipline.findAll();

    return res.status(200).json({
      groups,
      teachers,
      disciplines,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'Ошибка при загрузке административной панели',
    });
  }
});

export default router;
