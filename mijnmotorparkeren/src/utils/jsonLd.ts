export const jsonLd = (value: object) => JSON.stringify(value).replace(/</g, '\\u003c')
