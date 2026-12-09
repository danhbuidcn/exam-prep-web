export type MessageTree = { readonly [key: string]: string | MessageTree };

export type Messages<T> = { [K in keyof T]: T[K] extends string ? string : Messages<T[K]> };

export type MessagePath<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${MessagePath<T[K]>}`;
}[keyof T & string];
