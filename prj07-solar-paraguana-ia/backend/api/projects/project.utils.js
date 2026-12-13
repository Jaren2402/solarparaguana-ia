export const projectFilter = (query = {}, teacherId) => ({
  teacherId,
  status: true,
  ...(query.sectionId ? { sectionId: query.sectionId } : {}),
  ...(query.projectState ? { projectState: query.projectState } : {}),
  ...(query.search ? { title: { $regex: query.search, $options: 'i' } } : {}),
});
