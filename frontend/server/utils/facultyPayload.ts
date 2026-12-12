type FacultyRecord = Record<string, any>;

const valueFrom = (
  input: FacultyRecord,
  existing: FacultyRecord,
  key: string,
  fallback: unknown = '',
) => input[key] !== undefined ? input[key] : existing[key] !== undefined ? existing[key] : fallback;

export const normalizeFacultyPayload = (input: FacultyRecord = {}, existing: FacultyRecord = {}) => {
  const expertiseValue = valueFrom(input, existing, 'expertise', []);
  const expertise = Array.isArray(expertiseValue)
    ? expertiseValue
        .map((item: any) => String(item ?? '').trim())
        .filter(Boolean)
    : String(expertiseValue ?? '')
        .split(',')
        .map((item: string) => item.trim())
        .filter(Boolean);

  const photoUrl = input.photoUrl !== undefined
    ? input.photoUrl
    : valueFrom(input, existing, 'photo', existing.photoUrl ?? '');

  return {
    kind: input.kind === 'splash' || existing.kind === 'splash' ? 'splash' : 'faculty',
    name: String(valueFrom(input, existing, 'name')).trim(),
    designation: String(valueFrom(input, existing, 'designation')).trim(),
    qualification: String(valueFrom(input, existing, 'qualification')).trim(),
    department: String(valueFrom(input, existing, 'department')).trim(),
    experience: String(valueFrom(input, existing, 'experience')).trim(),
    description: String(valueFrom(input, existing, 'description')).trim(),
    expertise,
    photo: String(photoUrl ?? '').trim(),
    email: String(valueFrom(input, existing, 'email')).trim(),
    linkedin: String(valueFrom(input, existing, 'linkedin')).trim(),
    website: String(valueFrom(input, existing, 'website')).trim(),
    displayOrder: Number.isFinite(Number(valueFrom(input, existing, 'displayOrder', 0)))
      ? Number(valueFrom(input, existing, 'displayOrder', 0))
      : 0,
    isVisible: typeof valueFrom(input, existing, 'isVisible', true) === 'boolean'
      ? valueFrom(input, existing, 'isVisible', true)
      : true,
    enabled: typeof valueFrom(input, existing, 'enabled', true) === 'boolean'
      ? valueFrom(input, existing, 'enabled', true)
      : true,
    backgroundImage: String(valueFrom(input, existing, 'backgroundImage')).trim(),
    logo: String(valueFrom(input, existing, 'logo')).trim(),
    heading: String(valueFrom(input, existing, 'heading')).trim(),
    subheading: String(valueFrom(input, existing, 'subheading')).trim(),
    loadingText: String(valueFrom(input, existing, 'loadingText')).trim(),
    overlayColor: String(valueFrom(input, existing, 'overlayColor')).trim(),
    overlayOpacity: Number.isFinite(Number(valueFrom(input, existing, 'overlayOpacity', 0.78)))
      ? Number(valueFrom(input, existing, 'overlayOpacity', 0.78))
      : 0.78,
    maxDuration: Number.isFinite(Number(valueFrom(input, existing, 'maxDuration', 5000)))
      ? Number(valueFrom(input, existing, 'maxDuration', 5000))
      : 5000,
  };
};

export const serializeFacultyRecord = (record: FacultyRecord) => {
  const faculty = typeof record.toObject === 'function' ? record.toObject() : record;
  return {
    ...faculty,
    photoUrl: faculty.photoUrl || faculty.photo || '',
  };
};
