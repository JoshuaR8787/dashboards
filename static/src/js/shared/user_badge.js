/** @odoo-module **/

import { Component, onWillStart } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

export class UserBadge extends Component {
    setup() {
        this.user = useService("user");
        this.state = {
            name: "",
            role: "Usuario de Producción", // Default role
            avatarUrl: "",
        };

        onWillStart(async () => {
            const userId = this.user.userId;
            // In a real Odoo environment, we would fetch more details via ORM
            // For now, we'll use the session info if available or defaults
            this.state.name = this.user.name || "Usuario";
            this.state.avatarUrl = `/web/image?model=res.users&id=${userId}&field=avatar_128`;
        });
    }
}

UserBadge.template = "production_dashboard_module_16.UserBadge";
