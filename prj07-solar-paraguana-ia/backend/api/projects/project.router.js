import { Router } from 'express';
import { createProject, deleteProject, getProject, listProjects, updateProject } from './project.controller.js';
import { createProjectSchema, updateProjectSchema } from './project.schema.js';
import { validateFields } from '../../middlewares/validate-fields.js';
import { validateJwt } from '../../middlewares/validate-jwt.js';
import { validateRoles } from '../../middlewares/validate-roles.js';

export const projectRouter = Router();

projectRouter.use(validateJwt);
projectRouter.use(validateRoles('admin', 'technician'));
projectRouter.get('/', listProjects);
projectRouter.get('/:id', getProject);
projectRouter.post('/', validateFields(createProjectSchema), createProject);
projectRouter.put('/:id', validateFields(updateProjectSchema), updateProject);
projectRouter.delete('/:id', deleteProject);
