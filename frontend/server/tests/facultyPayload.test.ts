import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeFacultyPayload, serializeFacultyRecord } from '../utils/facultyPayload.js';
import { normalizeSettingsPayload } from '../utils/storage.js';

test('maps a replacement faculty photoUrl to the existing photo field', () => {
  const imageUrl = 'https://i.ibb.co/example/replacement-photo.jpg';
  const payload = normalizeFacultyPayload({
    name: 'Updated Faculty',
    designation: 'Lecturer',
    photoUrl: imageUrl,
  }, {
    photo: 'https://example.com/old-photo.jpg',
    qualification: 'LL.M.',
  });

  assert.equal(payload.photo, imageUrl);
  assert.equal(payload.qualification, 'LL.M.');
});

test('preserves the existing photo and omitted fields for partial updates', () => {
  const imageUrl = 'https://i.ibb.co/example/existing-photo.jpg';
  const payload = normalizeFacultyPayload(
    { department: 'Law' },
    {
      name: 'Existing Faculty',
      designation: 'Professor',
      photo: imageUrl,
      qualification: 'LL.M.',
      isVisible: false,
    },
  );

  assert.equal(payload.photo, imageUrl);
  assert.equal(payload.name, 'Existing Faculty');
  assert.equal(payload.designation, 'Professor');
  assert.equal(payload.qualification, 'LL.M.');
  assert.equal(payload.department, 'Law');
  assert.equal(payload.isVisible, false);
});

test('returns the saved photo through the existing frontend photoUrl property', () => {
  const imageUrl = 'https://i.ibb.co/example/faculty-photo.jpg';

  assert.equal(serializeFacultyRecord({ photo: imageUrl }).photoUrl, imageUrl);
});

test('preserves CMS courses and image fields when updating unrelated settings', () => {
  const partialSettings = normalizeSettingsPayload({ collegeName: 'Updated College' });
  assert.equal(Object.hasOwn(partialSettings, 'courses'), false);

  const imageUrl = 'https://i.ibb.co/example/course-photo.jpg';
  const courseSettings = normalizeSettingsPayload({
    courses: [{ name: 'Law', imageUrl }],
  });
  assert.equal(courseSettings.courses[0].imageUrl, imageUrl);
});
