# DropdownComponent Spec (`app/components/dropdown/dropdown.spec.ts`)

This file contains unit tests verifying the basic instantiation and functionality of the `DropdownComponent`.

## Look here to
- verify that `DropdownComponent` initializes correctly
- test the basic setup of the `DropdownComponent` in a testing environment
- ensure the component instance is truthy after setup

## Not here
- Component rendering logic: This is a unit test, not an integration test.
- Component API usage: Specific interactions with the component's inputs/outputs are not tested here.

## How it works
### Test Suite Setup
1. `beforeEach`: `TestBed.configureTestingModule` is called, importing `DropdownComponent`.
2. `compileComponents`: The testing module is compiled.
3. `fixture = TestBed.createComponent(DropdownComponent)`: An instance of `DropdownComponent` is created within the test fixture.
4. `component = fixture.componentInstance`: The component instance is extracted.
5. `fixture.detectChanges()`: Change detection is triggered to initialize the component state.
6. `it('should create')`: The test asserts that the `component` instance is truthy.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on `TestBed.configureTestingModule` successfully compiling `DropdownComponent`.
- The test only verifies instantiation (`should create`); deeper behavioral changes require adding more `it` blocks.

## Configuration
No configuration.
