// src/main/java/Stock_Inventory/security/MyUserDetailsService.java
package Stock_Inventory.security;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

@Service
public class MyUserDetailsService implements UserDetailsService {

    @Autowired
    private PasswordEncoder passwordEncoder; // Injected to encode passwords

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        // --- For demonstration purposes, we are using a simple in-memory user ---
        // In a real application, you would fetch user details from your database
        // (e.g., using a UserRepository and a User entity).
        if ("admin".equals(username)) {
            // Create a UserDetails object for the 'admin' user
            return User.builder()
                    .username("admin")
                    // IMPORTANT: The password "password123" must be encoded using BCryptPasswordEncoder
                    .password(passwordEncoder.encode("password123"))
                    .roles("ADMIN") // Assign the ADMIN role to this user
                    .build();
        }
        // If the username is not 'admin', throw an exception
        throw new UsernameNotFoundException("User not found with username: " + username);
    }
}