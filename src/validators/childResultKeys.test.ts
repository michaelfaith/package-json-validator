import { describe, expect, it } from 'vitest';

import type { Result } from '../Result.ts';
import {
  validateAuthor,
  validateBin,
  validateBugs,
  validateBundleDependencies,
  validateContributors,
  validateCpu,
  validateDependencies,
  validateDevEngines,
  validateDirectories,
  validateEngines,
  validateExports,
  validateFiles,
  validateFunding,
  validateKeywords,
  validateLibc,
  validateMan,
  validateOs,
  validatePeerDependenciesMeta,
  validatePublishConfig,
  validateRepository,
  validateScripts,
  validateSideEffects,
  validateWorkspaces,
} from './index.ts';

const getKeys = (result: Result) => result.childResults.map((child) => child.key);

describe('child result keys', () => {
  it.each([
    ['validateAuthor', validateAuthor],
    ['validateBin', validateBin],
    ['validateBugs', validateBugs],
    ['validateDependencies', validateDependencies],
    ['validateDevEngines', validateDevEngines],
    ['validateDirectories', validateDirectories],
    ['validateEngines', validateEngines],
    ['validateExports', validateExports],
    ['validateFunding', validateFunding],
    ['validatePeerDependenciesMeta', validatePeerDependenciesMeta],
    ['validatePublishConfig', validatePublishConfig],
    ['validateRepository', validateRepository],
    ['validateScripts', validateScripts],
  ] as [string, (value: unknown) => Result][])(
    '%s should set the key for object properties, in parsed order',
    (_, validator) => {
      const result = validator(JSON.parse('{ "name": "a", " padded ": "b", "": "c", "1": "d" }'));

      // Integer-like keys come first after parsing
      expect(getKeys(result)).toEqual(['1', 'name', ' padded ', '']);
      expect(result.childResults.map((child) => child.index)).toEqual([0, 1, 2, 3]);
    },
  );

  it.each([
    ['validateBundleDependencies', validateBundleDependencies],
    ['validateContributors', validateContributors],
    ['validateCpu', validateCpu],
    ['validateFiles', validateFiles],
    ['validateFunding', validateFunding],
    ['validateKeywords', validateKeywords],
    ['validateLibc', validateLibc],
    ['validateMan', validateMan],
    ['validateOs', validateOs],
    ['validateSideEffects', validateSideEffects],
    ['validateWorkspaces', validateWorkspaces],
  ] as [string, (value: unknown) => Result][])(
    '%s should not set the key for array elements',
    (_, validator) => {
      expect(getKeys(validator(['a', 'b']))).toEqual([undefined, undefined]);
    },
  );

  it('should set the key for properties of objects nested in objects', () => {
    const exportsResult = validateExports({ '.': { types: './a.d.ts', default: './a.js' } });
    const metaResult = validatePeerDependenciesMeta({ react: { optional: true } });
    const devEnginesResult = validateDevEngines({ runtime: { name: 'node', onFail: 'error' } });

    expect(getKeys(exportsResult.childResults[0])).toEqual(['types', 'default']);
    expect(getKeys(metaResult.childResults[0])).toEqual(['optional']);
    expect(getKeys(devEnginesResult.childResults[0])).toEqual(['name', 'onFail']);
  });

  it('should set the key for properties of objects nested in arrays', () => {
    const contributorsResult = validateContributors([{ name: 'a', email: 'a@b.com' }]);
    const devEnginesResult = validateDevEngines({ runtime: [{ name: 'node' }] });
    const fundingResult = validateFunding([{ type: 'a', url: 'https://example.com' }]);

    expect(getKeys(contributorsResult.childResults[0])).toEqual(['name', 'email']);
    expect(getKeys(devEnginesResult.childResults[0])).toEqual([undefined]);
    expect(getKeys(devEnginesResult.childResults[0].childResults[0])).toEqual(['name']);
    expect(getKeys(fundingResult.childResults[0])).toEqual(['type', 'url']);
  });
});
