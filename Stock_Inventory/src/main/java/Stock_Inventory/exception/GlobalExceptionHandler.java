package Stock_Inventory.exception;
 
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;

import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.ControllerAdvice;

import org.springframework.web.bind.annotation.ExceptionHandler;
 
@ControllerAdvice
public class GlobalExceptionHandler {
 
	@ExceptionHandler(EntityNotFoundException.class)
	public ResponseEntity<Map<String, String>> handleResourceNotFound(EntityNotFoundException ex) {
	    Map<String, String> response = new HashMap<>();
	    response.put("error", ex.getMessage());
	    
	    return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
	}

 
    // Optional: handle other exceptions

    @ExceptionHandler(Exception.class)
    
    public ResponseEntity<String> handleGenericException(Exception ex) {

        return new ResponseEntity<>("Internal Server Error: " + ex.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);

    }

}

 
