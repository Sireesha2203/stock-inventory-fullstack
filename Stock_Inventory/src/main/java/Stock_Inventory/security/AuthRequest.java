// src/main/java/Stock_Inventory/security/AuthRequest.java
package Stock_Inventory.security;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data // Lombok annotation for getters, setters, equals, hashCode, toString
@NoArgsConstructor // Lombok annotation for a no-argument constructor
@AllArgsConstructor // Lombok annotation for a constructor with all fields
public class AuthRequest {
    private String username;
    private String password;
}