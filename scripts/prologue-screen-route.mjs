export async function holdWorldKey(page, key, ms) {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
}

export async function finishStoryDialogue(page) {
  const dialogue = page.getByRole('region', { name: '대화' });
  await dialogue.waitFor();
  for (let step = 0; step < 25 && await dialogue.isVisible(); step++)
    await dialogue.getByRole('button').first().click();
  await dialogue.waitFor({ state: 'hidden' });
}

export async function enterFirstField(page, afterSnow) {
  await finishStoryDialogue(page);
  await afterSnow?.();
  await holdWorldKey(page, 'ArrowUp', 2100);
  await holdWorldKey(page, 'ArrowDown', 850);
  await holdWorldKey(page, 't', 120);
  await finishStoryDialogue(page);
  await holdWorldKey(page, 'ArrowUp', 500);
  await holdWorldKey(page, 't', 120);
  await finishStoryDialogue(page);
  await holdWorldKey(page, 'ArrowUp', 650);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('digimon-adventure-progress') ?? '{}')
    .checkpointId === 'field-camp');
  await finishStoryDialogue(page);
}
