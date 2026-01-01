import "@testing-library/jest-dom";

if (global.Range) {
  // @ts-ignore
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  global.Range.prototype.getClientRects = jest
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    .fn()
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    .mockReturnValue({ length: 0 });
  // @ts-ignore
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  global.Range.prototype.getBoundingClientRect = jest.fn().mockReturnValue({});
}
