// src/main/java/Stock_Inventory/controller/auth/AuthController.java
package Stock_Inventory.controller; // Adjust package if placed elsewhere

import Stock_Inventory.security.AuthRequest;
import Stock_Inventory.security.JwtUtil;
import Stock_Inventory.security.MyUserDetailsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth") // Base path for authentication endpoints
//@CrossOrigin(origins = "http://localhost:3000") // Allow your frontend to access this specific controller
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager; // Handles authentication logic

    @Autowired
    private JwtUtil jwtUtil; // For generating JWT tokens

    @Autowired
    private MyUserDetailsService userDetailsService; // To load user details after authentication

    @PostMapping("/authenticate")
    public ResponseEntity<?> createAuthenticationToken(@RequestBody AuthRequest authenticationRequest) {
        try {
            // Authenticate the user using the provided username and password
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(authenticationRequest.getUsername(), authenticationRequest.getPassword())
            );
        } catch (BadCredentialsException e) {
            // If authentication fails (bad credentials), return 401 Unauthorized
            return new ResponseEntity<>("Incorrect username or password", HttpStatus.UNAUTHORIZED);
        }

        // If authentication succeeds, load user details and generate a JWT
        final UserDetails userDetails = userDetailsService.loadUserByUsername(authenticationRequest.getUsername());
        final String jwt = jwtUtil.generateToken(userDetails);

        // Prepare the response body containing the JWT
        Map<String, String> response = new HashMap<>();
        response.put("jwt", jwt);
        response.put("message", "Authentication successful"); // Optional success message

        // Return 200 OK with the JWT token
        return ResponseEntity.ok(response);
    }
}