import { page, userEvent } from '@vitest/browser/context';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { collectTags } from '$lib/tags';
import type { Comment } from '$lib/types';
import CommentBrowser from './CommentBrowser.svelte';

const comments: Comment[] = [
	{
		body: '<p>Athena comment</p>',
		tags: ['Athena'],
		urn: 'urn:cts:greekLit:tlg0525.tlg001.apcip-nagy:1.1.1'
	},
	{
		body: '<p>Poseidon comment</p>',
		tags: ['Poseidon'],
		urn: 'urn:cts:greekLit:tlg0525.tlg001.apcip-nagy:1.1.2'
	}
];

describe('CommentBrowser', () => {
	it('filters comments by any selected tag and clears the filters', async () => {
		render(CommentBrowser, { comments, tags: collectTags(comments) });

		await expect.element(page.getByText('Showing 2 of 2 comments.')).toBeInTheDocument();

		const athenaCheckbox = page.getByRole('checkbox', { name: /Athena/ });
		const poseidonCheckbox = page.getByRole('checkbox', { name: /Poseidon/ });

		await athenaCheckbox.click();
		await expect.element(athenaCheckbox).toBeChecked();
		await expect.element(page.getByText('Showing 1 of 2 comments.')).toBeInTheDocument();
		await expect.element(page.getByText('Nagy (2025) on 1.1.1')).toBeInTheDocument();
		await expect.element(page.getByText('Nagy (2025) on 1.1.2')).not.toBeInTheDocument();

		await poseidonCheckbox.click();
		await expect.element(poseidonCheckbox).toBeChecked();
		await expect.element(page.getByText('Showing 2 of 2 comments.')).toBeInTheDocument();

		await page.getByRole('button', { name: 'Clear filters (2)' }).click();
		await expect.element(page.getByText('Showing 2 of 2 comments.')).toBeInTheDocument();
		await expect.element(athenaCheckbox).not.toBeChecked();
		await expect.element(poseidonCheckbox).not.toBeChecked();
		await expect.element(page.getByRole('button', { name: 'Clear filters' })).toBeDisabled();
	});

	it('toggles comments with a keyboard and exposes citation and tag links', async () => {
		render(CommentBrowser, { comments, tags: collectTags(comments) });

		const expandButton = page.getByRole('button', {
			name: 'Expand Nagy (2025) on 1.1.1'
		});
		await expect.element(expandButton).toHaveAttribute('aria-expanded', 'false');
		await expect.element(page.getByText('Athena comment')).not.toBeVisible();

		await userEvent.type(expandButton, '{Space}');
		await expect.element(page.getByText('Athena comment')).toBeVisible();

		const collapseButton = page.getByRole('button', {
			name: 'Collapse Nagy (2025) on 1.1.1'
		});
		await expect.element(collapseButton).toHaveAttribute('aria-expanded', 'true');
		await userEvent.type(collapseButton, '{Enter}');
		await expect.element(page.getByText('Athena comment')).not.toBeVisible();

		const citationHref = page
			.getByRole('link', { name: 'Nagy (2025) on 1.1.1' })
			.element()
			.getAttribute('href');
		const tagHref = page
			.getByRole('link', { name: 'Athena', exact: true })
			.element()
			.getAttribute('href');

		expect(citationHref).toContain('/passages/');
		expect(citationHref).toContain('#urn:cts:greekLit:tlg0525.tlg001.apcip-nagy:1.1.1');
		expect(tagHref).toContain('/tags/athena');
	});
});
