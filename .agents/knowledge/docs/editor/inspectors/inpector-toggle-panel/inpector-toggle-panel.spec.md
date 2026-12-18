# InpectorTogglePanel.spec.ts (`editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.spec.ts`)

This file contains the unit tests for verifying the correct initialization and presence of the `InpectorTogglePanel` component.

## Look here to
- verify that the `InpectorTogglePanel` component initializes successfully
- check the basic setup of the `InpectorTogglePanel` component in a test environment
- ensure the `InpectorTogglePanel` component is correctly loaded by `TestBed`

## Not here
- Component rendering logic: Handled by the component itself, not the tests.
- Application routing or state management: These are external to this unit test file.

## How it works
### Component Initialization Test
1. `beforeEach` runs: `TestBed.configureTestingModule` is called, importing `InpectorTogglePanel`.
2. `compileComponents` compiles the necessary components.
3. `TestBed.createComponent(InpectorTogglePanel)` creates the component fixture.
4. `fixture.detectChanges()` triggers change detection.
5. The `it('should create')` block asserts that the created `component` instance is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on Angular's `TestBed` successfully compiling and instantiating the component.
- The test only verifies instantiation (`toBeTruthy()`), not rendering or behavior.

## Configuration
No configuration.
