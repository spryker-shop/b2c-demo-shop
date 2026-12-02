<?php

/**
 * This file is part of the Spryker Commerce OS.
 * For full license information, please view the LICENSE file that was distributed with this source code.
 */

declare(strict_types = 1);

namespace Pyz\Yves\CmsContentWidget;

use Spryker\Yves\CmsContentWidget\CmsContentWidgetConfig as SprykerCmsContentWidgetConfig;

class CmsContentWidgetConfig extends SprykerCmsContentWidgetConfig
{
    public function isTwigContentSandboxEnabled(): bool
    {
        return true;
    }
}
