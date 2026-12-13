import { Project } from './project.model.js';
import { projectFilter } from './project.utils.js';
import { asyncHandler } from '../../helpers/async-handler.js';
import { HttpError } from '../../helpers/http-error.js';

export const listProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find(projectFilter(req.query, req.user.id))
    .sort({ number: 1 });
  res.json(projects);
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findOne({
    _id: req.params.id,
    teacherId: req.user.id,
    status: true,
  });
  if (!project) throw new HttpError(404, 'Proyecto no encontrado', 'PROJECT_NOT_FOUND');
  res.json(project);
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({
    ...req.body,
    teacherId: req.user.id,
  });
  res.status(201).json(project);
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, teacherId: req.user.id, status: true },
    req.body,
    { new: true, runValidators: true }
  );
  if (!project) throw new HttpError(404, 'Proyecto no encontrado', 'PROJECT_NOT_FOUND');
  res.json(project);
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, teacherId: req.user.id, status: true },
    { status: false },
    { new: true }
  );
  if (!project) throw new HttpError(404, 'Proyecto no encontrado', 'PROJECT_NOT_FOUND');
  res.json({ message: 'Proyecto desactivado', id: project._id });
});
