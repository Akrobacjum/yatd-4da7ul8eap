"""First-visit choice for tests that exercise the game without a cloud account."""


def local_welcome(page, *, tap=False):
    # File-based tests don't normally mock requests. Keep cloud writes blocked
    # even if a future regression wires the wrong handler to the local button.
    if page.url.startswith('file:'):
        page.route('https://**/sync/v1*', lambda route: route.abort())
    local = page.locator('#yd-welcome-local')
    primary = page.locator('#yd-welcome-go')
    primary.wait_for(state='visible')
    # Demo, linked profiles and earlier builds have only the continue button.
    button = local if local.is_visible() else primary
    if tap:
        button.tap()
    else:
        button.click()
