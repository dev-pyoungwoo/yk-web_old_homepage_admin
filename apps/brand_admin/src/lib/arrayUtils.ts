interface SortProps<T> {
  key: keyof T;
  order?: "asc" | "desc";
}

class Stream<T> {
  private readonly iterable: Iterable<T>;

  constructor(iterable: Iterable<T>) {
    this.iterable = iterable;
  }

  // static 메서드의 타입 정의 - iterable에 제네릭 타입 적용
  static from<T>(iterable: Iterable<T>): Stream<T> {
    return new Stream(iterable);
  }

  // Symbol.iterator 정의
  *[Symbol.iterator](): Generator<T> {
    yield* this.iterable;
  }

  // map 메서드 - 제네릭 U 사용 (매핑 이후 타입)
  map<U>(fn: (item: T) => U): Stream<U> {
    const self = this as Stream<T>;
    function* gen(): Generator<U> {
      for (const item of self.iterable) {
        yield fn(item);
      }
    }
    return new Stream(gen());
  }

  // filter 메서드 - 필터 함수의 타입 정의
  filter(fn: (item: T) => boolean): Stream<T> {
    const self = this as Stream<T>;
    function* gen(): Generator<T> {
      for (const item of self.iterable) {
        if (fn(item)) yield item;
      }
    }
    return new Stream(gen());
  }

  // limit 메서드 - 제한 개수 n의 타입 정의
  limit(n: number): Stream<T> {
    const self = this as Stream<T>;
    function* gen(): Generator<T> {
      let count = 0;
      for (const item of self.iterable) {
        if (count++ >= n) break;
        yield item;
      }
    }
    return new Stream(gen());
  }

  // forEach 메서드 - 소비 함수의 타입 정의
  forEach(fn: (item: T) => void): void {
    for (const item of this.iterable) {
      fn(item);
    }
  }

  // toArray 메서드 - 배열 형태로 변환
  toArray(): T[] {
    return [...this.iterable];
  }
}

const SortMultiple = <T>(data: T[], keys: SortProps<T>[]) => {
  return data.sort((a: T, b: T): number => {
    for (const { key, order = "asc" } of keys) {
      if (a[key] > b[key]) return order === "asc" ? 1 : -1;
      if (a[key] < b[key]) return order === "asc" ? -1 : 1;
      // 값이 같은 경우에는 다음 키로 넘어감
    }
    return 0; // 모든 키 값이 동일한 경우
  });
};

type MODE_TYPES = "contains" | "equals";

const FilterMultiple = <T extends { children?: T[] }>(
  data: T[],
  keys: (keyof T)[],
  value: T[keyof T],
  mode: MODE_TYPES = "contains"
) => {
  return data.filter((item: T) => {
    if (mode === "contains") {
      return keys.some((key) => {
        if (!item.children)
          return item[key]?.toString().includes(value?.toString() || "");
        else {
          item.children = item.children.filter((child) =>
            child[key]?.toString().includes(value?.toString() || "")
          );

          return (
            item.children.length > 0 ||
            item[key]?.toString().includes(value?.toString() || "")
          );
        }
      });
    }

    return keys.some((key) => item[key] == value);
  });
};

export type RecursiveParentBaseType<T> = {
  name: string;
  children: T[];
  parentId: number | undefined;
};

export type RecursiveParentType<T> = {
  parent?: T;
  parentName?: string;
};

const DataParentStructure = <T extends RecursiveParentBaseType<T>>(
  data: T[]
): (RecursiveParentType<T> & T)[] => {
  return data.flatMap((item) => {
    item.children.forEach((childItem) => {
      const child = childItem as RecursiveParentType<T> & T;
      child.parent = item;
      child.parentName = item.name;

      childItem.children.forEach((childChildItem) => {
        const recursiveChild = childChildItem as RecursiveParentType<T> & T;
        recursiveChild.parent = childItem;
        recursiveChild.parentName = childItem.name;
      });
    });

    return [item, ...item.children];
  });
};

/**
 * - `Sort`: `single`, `multiple`
 * ```typescript
 * ArrayUtils.Sort.single([{id: 1, name: '홍'}], 'id', 'desc');
 * ArrayUtils.Sort.multiple([{id: 1, name: '홍'}], [{key: 'id', order: 'desc'}]);
 * ```
 * - `Filter`: `single`, `multiple`
 * ```typescript
 * ArrayUtils.Filter.single([{id: 1, name: '홍'}], 'id', 'value');
 * ArrayUtils.Filter.multiple([{id: 1, name: '홍'}], ['id','name',...], 'value');
 * ```
 */
export const ArrayUtils = {
  Sort: {
    single: <T>(data: T[], sortKey: keyof T, order?: SortProps<T>["order"]) => {
      return SortMultiple<T>(data, [{ key: sortKey, order: order || "desc" }]);
    },
    multiple: <T>(data: T[], sortConfig: SortProps<T>[]) => {
      return SortMultiple<T>(data, sortConfig);
    },
  },
  Filter: {
    single: <T extends { children?: T[] | undefined }>(
      data: T[],
      filterKey: keyof T,
      value: T[keyof T],
      mode?: MODE_TYPES
    ) => {
      return FilterMultiple<T>(data, [filterKey], value, mode);
    },
    multiple: <T extends { children?: T[] | undefined }>(
      data: T[],
      filterConfig: (keyof T)[],
      value: T[keyof T],
      mode?: MODE_TYPES
    ) => {
      return FilterMultiple<T>(data, filterConfig, value, mode);
    },
    andConditions: <T>(
      data: T[],
      config: {
        key: keyof T;
        filter: (value: T[keyof T], item: T) => boolean;
      }[]
    ) => {
      return data.filter(
        (item) =>
          !config.some((config) => !config.filter(item[config.key], item))
      );
    },
  },
  Data: {
    parentStructure: DataParentStructure,
  },
  Stream: <T>(iterable: T[]) => {
    return new Stream<T>(iterable);
  },
};
