// Keep repeated embodiments apart and defer tasks when the first page can still be filled.
export function galleryPages(tasks, { order, later, pageSize, searching = false, appended = new Set() }) {
  const newTasks = tasks.filter(task => appended.has(task.id));
  if (newTasks.length) {
    // Additional clips fill the end of the catalog without reshuffling the current pages.
    const current = tasks.filter(task => !appended.has(task.id));
    const pages = galleryPages(current, { order, later, pageSize, searching });
    for (const task of newTasks.sort((a, b) => order.get(a.id) - order.get(b.id))) {
      if (!pages.length || pages.at(-1).length === pageSize) pages.push([]);
      pages.at(-1).push(task);
    }
    return pages;
  }

  const byBody = new Map();
  for (const task of tasks) {
    if (!byBody.has(task.bodyId)) byBody.set(task.bodyId, { regular: [], deferred: [] });
    const group = byBody.get(task.bodyId);
    (later.has(task.id) ? group.deferred : group.regular).push(task);
  }
  if (!byBody.size) return [];

  const rank = task => order.get(task.id) ?? Number.MAX_SAFE_INTEGER;
  const groups = [...byBody.values()];
  let largest = 0;
  let tied = 0;
  for (const { regular, deferred } of groups) {
    regular.sort((a, b) => rank(a) - rank(b));
    deferred.sort((a, b) => rank(a) - rank(b));
    const count = regular.length + deferred.length;
    if (count > largest) {
      largest = count;
      tied = 1;
    } else if (count === largest) {
      tied++;
    }
  }

  const regularCount = groups.reduce((count, group) => count + group.regular.length, 0);
  // Prefer regular tasks only when they can fill the first page.
  const reserveFirst = !searching && regularCount >= pageSize;
  function arrange(gap) {
    const queues = groups.map(({ regular, deferred }) => ({
      regular, deferred, r: 0, d: 0, left: regular.length + deferred.length, last: -Infinity,
    }));
    const pages = [];
    let position = 0;
    while (position < tasks.length) {
      const page = [];
      const restricted = reserveFirst && pages.length === 0;
      while (page.length < pageSize && position < tasks.length) {
        let best, nextTask, bestCount;
        let available = false;
        for (const queue of queues) {
          const regular = queue.regular[queue.r];
          const deferred = restricted ? undefined : queue.deferred[queue.d];
          if (!regular && !deferred) continue;
          available = true;
          if (position - queue.last < gap) continue;
          const task = !regular || (deferred && rank(deferred) < rank(regular)) ? deferred : regular;
          // Serve the largest backlogs first; among ties, use the least recently seen body.
          const count = restricted && regularCount <= pageSize ? queue.regular.length - queue.r : queue.left;
          if (!best || count > bestCount || (count === bestCount && (
            queue.last < best.last || (queue.last === best.last && rank(task) < rank(nextTask))
          ))) {
            best = queue;
            bestCount = count;
            nextTask = task;
          }
        }
        if (!best) {
          if (available) return null;
          break; // The remaining tasks are all deferred. Start the next page.
        }
        if (best.regular[best.r] === nextTask) best.r++;
        else best.d++;
        page.push(nextTask);
        best.last = position++;
        best.left--;
      }
      pages.push(page);
    }
    return pages;
  }

  // Bodies tied for the highest count each need a slot after the last full interval.
  let upper = largest > 1 ? Math.floor((tasks.length - tied) / (largest - 1)) : 1;
  let lower = 1;
  let bestPages = arrange(1);
  while (lower < upper) {
    const gap = Math.ceil((lower + upper) / 2);
    const pages = arrange(gap);
    if (pages) {
      lower = gap;
      bestPages = pages;
    } else {
      upper = gap - 1;
    }
  }
  return bestPages;
}
