import { emailFormat, urlFormat } from '../formats.ts';
import { ChildResult, Result } from '../Result.ts';
import { type People, type Person } from './People.types.ts';

/** @internal */
export const isPersonArray = (obj: unknown): obj is Person[] => {
  return Array.isArray(obj) && obj.every((item) => isPerson(item));
};

export const isPerson = (obj: unknown): obj is Person => {
  return typeof obj === 'object' && obj !== null && 'name' in obj;
};

const validatePerson = (obj: Person | string): Result => {
  let result = new Result();
  if (typeof obj == 'string') {
    // eslint-disable-next-line regexp/no-super-linear-backtracking, regexp/no-unused-capturing-group
    const authorRegex = /^([^<(\s][^<(]*)?(\s*<(.*?)>)?(\s*\((.*?)\))?/;
    const authorFields = authorRegex.exec(obj);
    if (authorFields) {
      const authorName = authorFields[1];
      const authorEmail = authorFields[3];
      const authorUrl = authorFields[5];
      const objResult = validatePerson({
        email: authorEmail,
        name: authorName,
        url: authorUrl,
      });
      // Since this wasn't originally an object, we need to flatten the child results
      // into this result object.
      result = objResult.flatten();
    }
  } else if (typeof obj == 'object') {
    if (typeof obj.name === 'undefined') {
      result.addIssue('person should have a name');
    }
    const entries = Object.entries(obj) as [string, unknown][];
    for (let i = 0; i < entries.length; i++) {
      const [key, value] = entries[i];
      const childResult = new ChildResult({ index: i, key });
      if (key === 'name' || key === 'email' || key === 'url') {
        if (typeof value === 'string') {
          if (key === 'name' && value.trim() === '') {
            childResult.addIssue(`name should not be empty`);
          }
          if (key === 'email' && value && !emailFormat.test(value)) {
            childResult.addIssue(`email is not valid: ${value}`);
          }
          if (key === 'url' && value && !urlFormat.test(value)) {
            childResult.addIssue(`url is not valid: ${value}`);
          }
        } else if (value !== undefined) {
          // `undefined` is allowed, because that's how the missing parts of a
          // person string are represented.
          childResult.addIssue(`${key} should be a string`);
        }
      }
      if (key === 'web') {
        // `web` isn't a documented person property, so its type isn't checked
        const web = value as string;
        if (web && !urlFormat.test(web)) {
          childResult.addIssue(`url is not valid: ${web}`);
        }
      }
      result.addChildResult(childResult);
    }
  } else {
    result.addIssue('person field must be an object or a string');
  }
  return result;
};

/**
 * Validate 'people' fields, which can be an object like this:
 *
 * {
 *   "name" : "Barney Rubble"
 *   "email" : "b@rubble.com",
 *   "url" : "http://barnyrubble.tumblr.com/"
 * }
 *
 * An array of such objects.
 * Or a single string like this:
 * "Barney Rubble &lt;b@rubble.com> (http://barnyrubble.tumblr.com/)
 */
export const validatePeople = (obj: People): Result => {
  if (Array.isArray(obj)) {
    const result = new Result();
    for (let i = 0; i < obj.length; i++) {
      result.addChildResult(i, validatePerson(obj[i]));
    }
    return result;
  } else {
    return validatePerson(obj);
  }
};
