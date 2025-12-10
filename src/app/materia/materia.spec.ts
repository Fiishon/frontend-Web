import { Materia } from './materia';

describe('Materia', () => {
  let instance: Materia;

  beforeEach(() => {
    // If Materia is an interface or type, use a mock object for testing
    instance = {} as Materia;
  });

  it('should create', () => {
    expect(instance).toBeTruthy();
  });
});
