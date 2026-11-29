import { cx } from 'class-variance-authority';

function getWidthGroup(className: string): string | null {
  const modifierSeparator = className.lastIndexOf(':');
  const modifiers = className.slice(0, modifierSeparator + 1);
  const utility = className.slice(modifierSeparator + 1).replace(/^!/, '');

  return utility.startsWith('w-') ? `${modifiers}width` : null;
}

export function cn(...inputs: Parameters<typeof cx>): string {
  const classNames = cx(...inputs).split(/\s+/).filter(Boolean);
  const latestWidthIndex = new Map<string, number>();
  const mergedClassNames: Array<string | null> = [];

  for (const className of classNames) {
    const widthGroup = getWidthGroup(className);
    if (widthGroup) {
      const previousIndex = latestWidthIndex.get(widthGroup);
      if (previousIndex !== undefined) mergedClassNames[previousIndex] = null;
      latestWidthIndex.set(widthGroup, mergedClassNames.length);
    }

    mergedClassNames.push(className);
  }

  return mergedClassNames.filter((className): className is string => className !== null).join(' ');
}
